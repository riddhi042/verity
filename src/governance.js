import { randomUUID } from 'node:crypto';
import api, { route } from '@forge/api';
import { kvs, WhereConditions } from '@forge/kvs';

const MODEL_PREFIX = 'model:';
const EVIDENCE_PREFIX = 'evidence:';
const CONCERN_PREFIX = 'concern:';
const PAGE_SIZE = 50;
const SUMMARY_MODEL_LIMIT = 100;
const MAX_EVIDENCE_PER_MODEL = 25;
const MAX_CONCERNS_PER_MODEL = 50;
const JIRA_LOOKUP_LIMIT = 25;
const ISSUE_KEY_PATTERN = /^[A-Z][A-Z0-9_]+-\d+$/;

// Returns { value, error }. A non-empty `error` means the input is invalid.
function readText(value, field, maxLength, required = false) {
  if (typeof value !== 'string') {
    return { value: '', error: required ? `${field} is required.` : undefined };
  }
  const text = value.trim();
  if (required && !text) return { value: '', error: `${field} is required.` };
  if (text.length > maxLength) return { value: '', error: `${field} must be ${maxLength} characters or fewer.` };
  return { value: text };
}

function isRecordId(value) {
  return typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value);
}

async function listByPrefix(prefix, limit = 500) {
  const values = [];
  let cursor;
  do {
    let query = kvs.query().where('key', WhereConditions.beginsWith(prefix)).limit(PAGE_SIZE);
    if (cursor) query = query.cursor(cursor);
    const page = await query.getMany();
    values.push(...page.results.map(({ value }) => value));
    cursor = page.nextCursor;
  } while (cursor && values.length < limit);
  return { values: values.slice(0, limit), truncated: Boolean(cursor) };
}

async function requireModel(modelId) {
  if (!isRecordId(modelId)) throw new Error('Select a valid registered model.');
  const model = await kvs.get(`${MODEL_PREFIX}${modelId}`);
  if (!model) throw new Error('That model record was not found. Refresh the registry and try again.');
  return model;
}

/* ---------------------------------- Evidence ---------------------------------- */

export async function listModelEvidence(modelId) {
  await requireModel(modelId);
  return (await listByPrefix(`${EVIDENCE_PREFIX}${modelId}:`)).values
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addModelEvidence(payload) {
  const model = await requireModel(payload?.modelId);
  const title = readText(payload?.title, 'Page title', 160, true);
  const urlText = readText(payload?.url, 'Confluence page URL', 2048, true);
  const inputError = title.error || urlText.error;
  if (inputError) return { error: inputError };

  let parsedUrl;
  try {
    parsedUrl = new URL(urlText.value);
  } catch {
    return { error: 'Enter a valid Confluence page URL.' };
  }
  const isConfluenceCloudPage =
    parsedUrl.protocol === 'https:' &&
    parsedUrl.hostname.endsWith('.atlassian.net') &&
    parsedUrl.pathname.startsWith('/wiki/') &&
    !parsedUrl.username &&
    !parsedUrl.password;
  if (!isConfluenceCloudPage) {
    return { error: 'Use an HTTPS link to a Confluence Cloud page, like https://your-site.atlassian.net/wiki/...' };
  }

  const normalizedUrl = parsedUrl.toString();
  const existing = (await listByPrefix(`${EVIDENCE_PREFIX}${model.id}:`, MAX_EVIDENCE_PER_MODEL + 1)).values;
  if (existing.length >= MAX_EVIDENCE_PER_MODEL) {
    return { error: `A model can have up to ${MAX_EVIDENCE_PER_MODEL} evidence links. Remove one first.` };
  }
  if (existing.some((item) => item.url === normalizedUrl)) {
    return { error: 'That page is already linked to this model.' };
  }

  const evidence = {
    id: randomUUID(),
    modelId: model.id,
    title: title.value,
    url: normalizedUrl,
    createdAt: new Date().toISOString(),
  };
  await kvs.set(`${EVIDENCE_PREFIX}${model.id}:${evidence.id}`, evidence);
  return { evidence };
}

export async function removeModelEvidence(payload) {
  const model = await requireModel(payload?.modelId);
  if (!isRecordId(payload?.evidenceId)) return { error: 'Select a valid evidence link.' };
  const key = `${EVIDENCE_PREFIX}${model.id}:${payload.evidenceId}`;
  const existing = await kvs.get(key);
  if (!existing) return { error: 'That evidence link was not found. Refresh and try again.' };
  await kvs.delete(key);
  return { removed: true };
}

/* ------------------------------ Jira issue status ------------------------------ */

// Reads the live status of linked Jira issues under the current user's access.
// Rovo actions run in a different context from the web app, so try the plain user
// context first and then the explicit account id.
async function readIssueWithUserAccess(issueKey, accountId) {
  const strategies = [['current user', () => api.asUser()]];
  if (accountId) strategies.push(['account id', () => api.asUser(accountId)]);
  let note = 'Jira did not return issue details.';
  for (const [label, getClient] of strategies) {
    try {
      const response = await getClient().requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary%2Cstatus`);
      if (response.ok) return { response };
      note = `Jira returned HTTP ${response.status} (${label}).`;
    } catch (error) {
      const message = error instanceof Error ? error.message.slice(0, 160) : 'unknown error';
      console.error(`Jira status lookup failed (${label}):`, message);
      note = `Jira lookup failed (${label}).`;
    }
  }
  return { note };
}

async function fetchJiraIssueStates(issueKeys, accountId) {
  const keys = [...new Set(issueKeys.filter((key) => typeof key === 'string' && ISSUE_KEY_PATTERN.test(key)))];
  const lookup = keys.slice(0, JIRA_LOOKUP_LIMIT);
  const entries = await Promise.all(lookup.map(async (issueKey) => {
    const { response, note } = await readIssueWithUserAccess(issueKey, accountId);
    if (!response) return [issueKey, { available: false, note }];
    try {
      const issue = await response.json();
      const status = issue.fields?.status;
      return [issueKey, {
        available: true,
        summary: issue.fields?.summary || null,
        status: status?.name || null,
        statusCategory: status?.statusCategory?.key || null,
      }];
    } catch {
      return [issueKey, { available: false, note: 'Jira returned an unreadable response.' }];
    }
  }));
  return { states: new Map(entries), omitted: keys.length > lookup.length };
}

// A concern is open unless it was resolved in Verity or its Jira issue is in a "done" status category.
function withJiraState(concern, states) {
  const jira = concern.issueKey ? states.get(concern.issueKey) : undefined;
  let status = concern.status;
  if (status === 'open' && jira?.available && jira.statusCategory === 'done') status = 'resolved-in-jira';
  return {
    ...concern,
    verityStatus: concern.status,
    status,
    jiraStatus: jira?.available ? jira.status : null,
    jiraStatusCategory: jira?.available ? jira.statusCategory : null,
    jiraSummary: jira?.available ? jira.summary : null,
    jiraStatusNote: jira && !jira.available ? jira.note : null,
  };
}

/* ---------------------------------- Concerns ---------------------------------- */

function toAdf(text) {
  return {
    type: 'doc',
    version: 1,
    content: text.split(/\n+/).filter(Boolean).map((line) => ({
      type: 'paragraph',
      content: [{ type: 'text', text: line }],
    })),
  };
}

export async function createModelConcern(payload) {
  const model = await requireModel(payload?.modelId);
  const projectKeyInput = readText(payload?.projectKey, 'Jira project key', 10, true);
  const title = readText(payload?.title, 'Concern title', 180, true);
  const details = readText(payload?.details, 'Concern details', 2000, true);
  const inputError = projectKeyInput.error || title.error || details.error;
  if (inputError) return { error: inputError };

  const projectKey = projectKeyInput.value.toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,9}$/.test(projectKey)) return { error: 'Enter a valid Jira project key, such as DEMO.' };

  const existing = (await listByPrefix(`${CONCERN_PREFIX}${model.id}:`, MAX_CONCERNS_PER_MODEL + 1)).values;
  if (existing.length >= MAX_CONCERNS_PER_MODEL) {
    return { error: `A model can have up to ${MAX_CONCERNS_PER_MODEL} concerns.` };
  }

  const description = [
    `Model: ${model.name} (provider ${model.provider}, version ${model.version})`,
    `Business purpose: ${model.purpose}`,
    `Concern: ${details.value}`,
    'Created by Verity from a user-submitted governance concern. Verity does not independently verify the concern.',
  ].join('\n');

  const response = await api.asUser().requestJira(route`/rest/api/3/issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        project: { key: projectKey },
        issuetype: { name: 'Task' },
        summary: `[Verity] ${title.value}`,
        description: toAdf(description),
        labels: ['verity-governance', `verity-model-${model.id}`],
      },
    }),
  });

  if (!response.ok) {
    if (response.status === 400 || response.status === 404) {
      return { error: 'Jira could not create the issue. Check the project key and confirm that this project allows Task issues.' };
    }
    if (response.status === 401 || response.status === 403) {
      return { error: 'Jira denied issue creation. Check your project permissions and upgrade the Verity installation to grant Jira access.' };
    }
    return { error: `Jira issue creation failed (HTTP ${response.status}). Try again or contact your Jira administrator.` };
  }

  const issue = await response.json();
  const concern = {
    id: randomUUID(),
    modelId: model.id,
    title: title.value,
    details: details.value,
    status: 'open',
    issueKey: issue.key,
    issueUrl: typeof issue.self === 'string' ? `${new URL(issue.self).origin}/browse/${encodeURIComponent(issue.key)}` : '',
    createdAt: new Date().toISOString(),
  };
  try {
    await kvs.set(`${CONCERN_PREFIX}${model.id}:${concern.id}`, concern);
  } catch {
    return { error: `Jira created ${concern.issueKey}, but Verity could not save its link. Keep the issue key and retry from the model later.` };
  }
  return { concern };
}

export async function listModelConcerns(modelId) {
  await requireModel(modelId);
  const concerns = (await listByPrefix(`${CONCERN_PREFIX}${modelId}:`)).values
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  try {
    const { states } = await fetchJiraIssueStates(concerns.map((concern) => concern.issueKey));
    return concerns.map((concern) => withJiraState(concern, states));
  } catch {
    return concerns;
  }
}

export async function resolveModelConcern(payload) {
  const model = await requireModel(payload?.modelId);
  if (!isRecordId(payload?.concernId)) return { error: 'Select a valid concern.' };
  const key = `${CONCERN_PREFIX}${model.id}:${payload.concernId}`;
  const concern = await kvs.get(key);
  if (!concern) return { error: 'That concern was not found. Refresh and try again.' };
  const resolved = { ...concern, status: 'resolved-in-verity', resolvedAt: new Date().toISOString() };
  await kvs.set(key, resolved);
  return { concern: resolved };
}

/* ------------------------------ Governance summary ------------------------------ */

export async function getGovernanceAttention(options = {}) {
  const [modelPage, evidencePage, concernPage] = await Promise.all([
    listByPrefix(MODEL_PREFIX, SUMMARY_MODEL_LIMIT + 1),
    listByPrefix(EVIDENCE_PREFIX, 1000),
    listByPrefix(CONCERN_PREFIX, 1000),
  ]);
  const models = modelPage.values;
  const allEvidence = evidencePage.values;
  const allConcerns = concernPage.values;
  const modelLimitExceeded = models.length > SUMMARY_MODEL_LIMIT;

  // Look up open concerns first so the most important issues are always checked.
  const orderedConcerns = [
    ...allConcerns.filter((concern) => concern.status === 'open'),
    ...allConcerns.filter((concern) => concern.status !== 'open'),
  ];
  let jiraStates = new Map();
  let jiraLookupOmitted = false;
  try {
    const lookup = await fetchJiraIssueStates(orderedConcerns.map((concern) => concern.issueKey), options.accountId);
    jiraStates = lookup.states;
    jiraLookupOmitted = lookup.omitted;
  } catch {
    jiraLookupOmitted = true;
  }

  const evidenceByModel = new Map();
  const concernsByModel = new Map();
  for (const evidence of allEvidence) {
    const values = evidenceByModel.get(evidence.modelId) || [];
    values.push(evidence);
    evidenceByModel.set(evidence.modelId, values);
  }
  for (const concern of allConcerns) {
    const values = concernsByModel.get(concern.modelId) || [];
    values.push(withJiraState(concern, jiraStates));
    concernsByModel.set(concern.modelId, values);
  }

  const summaries = models.slice(0, SUMMARY_MODEL_LIMIT).map((model) => {
    const evidence = evidenceByModel.get(model.id) || [];
    const concerns = concernsByModel.get(model.id) || [];
    const openConcerns = concerns.filter((concern) => concern.status === 'open');
    const gaps = [];
    if (!model.owner?.trim()) gaps.push('No owner or team is recorded.');
    if (evidence.length === 0 && !evidencePage.truncated) gaps.push('No Confluence evidence link is recorded.');
    if (evidence.length === 0 && evidencePage.truncated) gaps.push('Evidence scan is incomplete; link coverage is unknown.');
    if (openConcerns.length > 0) gaps.push(`${openConcerns.length} open concern${openConcerns.length === 1 ? '' : 's'} recorded.`);
    if (concerns.length === 0 && concernPage.truncated) gaps.push('Concern scan is incomplete; concern status is unknown.');
    return {
      id: model.id,
      name: model.name,
      provider: model.provider,
      version: model.version,
      owner: model.owner || null,
      isSample: Boolean(model.isSample),
      evidence: evidence.map(({ title, url }) => ({ title, url })),
      concerns: concerns.map(({ title, issueKey, issueUrl, status, verityStatus, jiraStatus, jiraSummary, jiraStatusNote }) => (
        { title, issueKey, issueUrl, status, verityStatus, jiraStatus, jiraSummary, jiraStatusNote }
      )),
      openConcerns: openConcerns.map(({ title, issueKey, issueUrl, jiraStatus }) => ({ title, issueKey, issueUrl, jiraStatus })),
      attentionReasons: gaps,
    };
  });

  return {
    source: 'Verity model registry and linked records',
    modelCount: summaries.length,
    models: summaries,
    modelsOmitted: modelLimitExceeded || modelPage.truncated,
    evidenceRecordsOmitted: evidencePage.truncated,
    concernRecordsOmitted: concernPage.truncated,
    jiraStatusLookupIncomplete: jiraLookupOmitted,
    scanCompleteness: {
      models: !modelPage.truncated,
      evidenceLinks: !evidencePage.truncated,
      concerns: !concernPage.truncated,
      jiraStatuses: !jiraLookupOmitted,
    },
    ruleDefinitions: [
      'Owner gap: no owner/team is entered on the model record.',
      'Evidence gap: no Confluence page link has been attached in Verity.',
      'Open concern: a concern raised in Verity whose linked Jira issue is not in a done status. Resolving it in Verity also closes it here. If Jira status cannot be read, the Verity status is used.',
    ],
    disclaimer: 'These are record completeness checks only. They are not a safety, fairness, legal compliance, or numerical risk assessment. Missing data is unknown, not a pass.',
  };
}

export async function getRovoGovernanceAttention(context) {
  const summary = await getGovernanceAttention({ accountId: context?.principal?.accountId || context?.accountId });
  const linkedJiraIssues = summary.models.flatMap((model) => model.concerns
    .filter((concern) => concern.issueKey)
    .map((concern) => ({
      issueKey: concern.issueKey,
      modelName: model.name,
      concernTitle: concern.title,
      verityStatus: concern.verityStatus,
      effectiveStatus: concern.status,
      summary: concern.jiraSummary,
      status: concern.jiraStatus || 'Unavailable to this user',
      statusDetails: concern.jiraStatusNote || undefined,
    })));

  return {
    ...summary,
    linkedJiraIssues,
    jiraIssuesOmitted: summary.jiraStatusLookupIncomplete,
    disclaimer: `${summary.disclaimer} Jira issue details are requested with the current user's access; inaccessible issues are marked unavailable.`,
  };
}

/* ------------------------------- Sample workspace ------------------------------- */

const SAMPLE_MODELS = [
  {
    name: '[Sample] Support chatbot',
    provider: 'Example Provider',
    version: 'v2.1',
    purpose: 'Answers customer questions in the help center (sample record).',
    owner: 'Customer Support',
    deploymentStage: 'Production',
  },
  {
    name: '[Sample] Resume screening model',
    provider: 'Example Provider',
    version: 'v1.0',
    purpose: 'Ranks job applicants for recruiters (sample record).',
    owner: '',
    deploymentStage: 'Staging',
  },
  {
    name: '[Sample] Document summarizer',
    provider: 'Example Provider',
    version: 'v3.2',
    purpose: 'Summarizes internal documents (sample record).',
    owner: 'Knowledge Team',
    deploymentStage: 'Development',
    evidence: {
      title: 'Sample model card (placeholder link)',
      url: 'https://sample.atlassian.net/wiki/spaces/SAMPLE/pages/1/Sample-model-card',
    },
  },
];

export async function loadSampleWorkspace() {
  const existing = (await listByPrefix(MODEL_PREFIX, SUMMARY_MODEL_LIMIT + 1)).values;
  if (existing.some((model) => model.isSample)) {
    return { error: 'Sample records are already loaded. Clear them first to reload.' };
  }
  if (existing.length + SAMPLE_MODELS.length > SUMMARY_MODEL_LIMIT) {
    return { error: 'There is not enough room in the registry for the sample records.' };
  }
  const now = Date.now();
  for (const [index, sample] of SAMPLE_MODELS.entries()) {
    const { evidence, ...fields } = sample;
    const model = {
      id: randomUUID(),
      ...fields,
      isSample: true,
      createdAt: new Date(now + index).toISOString(),
    };
    await kvs.set(`${MODEL_PREFIX}${model.id}`, model);
    if (evidence) {
      const record = {
        id: randomUUID(),
        modelId: model.id,
        title: evidence.title,
        url: evidence.url,
        isSample: true,
        createdAt: new Date(now + index).toISOString(),
      };
      await kvs.set(`${EVIDENCE_PREFIX}${model.id}:${record.id}`, record);
    }
  }
  return { created: SAMPLE_MODELS.length };
}

export async function clearSampleWorkspace() {
  const samples = (await listByPrefix(MODEL_PREFIX, SUMMARY_MODEL_LIMIT + 1)).values.filter((model) => model.isSample);
  for (const model of samples) {
    const evidence = (await listByPrefix(`${EVIDENCE_PREFIX}${model.id}:`)).values;
    for (const item of evidence) await kvs.delete(`${EVIDENCE_PREFIX}${model.id}:${item.id}`);
    const concerns = (await listByPrefix(`${CONCERN_PREFIX}${model.id}:`)).values;
    for (const item of concerns) await kvs.delete(`${CONCERN_PREFIX}${model.id}:${item.id}`);
    await kvs.delete(`${MODEL_PREFIX}${model.id}`);
  }
  return { removed: samples.length };
}
