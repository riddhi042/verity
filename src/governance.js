import { randomUUID } from 'node:crypto';
import api, { route } from '@forge/api';
import { kvs, WhereConditions } from '@forge/kvs';

const EVIDENCE_PREFIX = 'evidence:';
const CONCERN_PREFIX = 'concern:';
const PAGE_SIZE = 50;
const SUMMARY_MODEL_LIMIT = 100;

function cleanText(value, field, maxLength, required = false) {
  if (typeof value !== 'string') return required ? `${field} is required.` : '';
  const cleaned = value.trim();
  if (required && !cleaned) return `${field} is required.`;
  if (cleaned.length > maxLength) return `${field} must be ${maxLength} characters or fewer.`;
  return cleaned;
}

function isModelId(value) {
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
  if (!isModelId(modelId)) throw new Error('Select a valid registered model.');
  const model = await kvs.get(`model:${modelId}`);
  if (!model) throw new Error('That model record was not found. Refresh the registry and try again.');
  return model;
}

export async function listModelEvidence(modelId) {
  await requireModel(modelId);
  return (await listByPrefix(`${EVIDENCE_PREFIX}${modelId}:`)).values
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addModelEvidence(payload) {
  const model = await requireModel(payload?.modelId);
  const title = cleanText(payload?.title, 'Page title', 160, true);
  const urlText = cleanText(payload?.url, 'Confluence page URL', 2048, true);
  const error = title || urlText;
  if (error) return { error };

  let parsedUrl;
  try {
    parsedUrl = new URL(urlText);
  } catch {
    return { error: 'Enter a valid Confluence page URL.' };
  }
  if (parsedUrl.protocol !== 'https:' || !parsedUrl.pathname.includes('/wiki/')) {
    return { error: 'Use an HTTPS link to a Confluence page (its path should include /wiki/).' };
  }

  const evidence = {
    id: randomUUID(),
    modelId: model.id,
    title,
    url: parsedUrl.toString(),
    createdAt: new Date().toISOString(),
  };
  await kvs.set(`${EVIDENCE_PREFIX}${model.id}:${evidence.id}`, evidence);
  return { evidence };
}

export async function removeModelEvidence(payload) {
  const model = await requireModel(payload?.modelId);
  const evidenceId = cleanText(payload?.evidenceId, 'Evidence record', 36, true);
  if (!/^[0-9a-f-]{36}$/i.test(evidenceId)) return { error: 'Select a valid evidence link.' };
  const key = `${EVIDENCE_PREFIX}${model.id}:${evidenceId}`;
  const existing = await kvs.get(key);
  if (!existing) return { error: 'That evidence link was not found. Refresh and try again.' };
  await kvs.delete(key);
  return { removed: true };
}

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
  const projectKey = cleanText(payload?.projectKey, 'Jira project key', 10, true).toUpperCase();
  const title = cleanText(payload?.title, 'Concern title', 180, true);
  const details = cleanText(payload?.details, 'Concern details', 2000, true);
  const validationError = projectKey || title || details;
  if (validationError) return { error: validationError };
  if (!/^[A-Z][A-Z0-9_]{1,9}$/.test(projectKey)) return { error: 'Enter a valid Jira project key, such as DEMO.' };

  const description = [
    `Model: ${model.name} (provider ${model.provider}, version ${model.version})`,
    `Business purpose: ${model.purpose}`,
    `Concern: ${details}`,
    'Created by Verity from a user-submitted governance concern. Verity does not independently verify the concern.',
  ].join('\n');

  const response = await api.asUser().requestJira(route`/rest/api/3/issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        project: { key: projectKey },
        issuetype: { name: 'Task' },
        summary: `[Verity] ${title}`,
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
    title,
    details,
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
  return (await listByPrefix(`${CONCERN_PREFIX}${modelId}:`)).values
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function resolveModelConcern(payload) {
  const model = await requireModel(payload?.modelId);
  const concernId = cleanText(payload?.concernId, 'Concern record', 36, true);
  if (!/^[0-9a-f-]{36}$/i.test(concernId)) return { error: 'Select a valid concern.' };
  const key = `${CONCERN_PREFIX}${model.id}:${concernId}`;
  const concern = await kvs.get(key);
  if (!concern) return { error: 'That concern was not found. Refresh and try again.' };
  const resolved = { ...concern, status: 'resolved-in-verity', resolvedAt: new Date().toISOString() };
  await kvs.set(key, resolved);
  return { concern: resolved };
}

export async function getGovernanceAttention() {
  const [modelPage, evidencePage, concernPage] = await Promise.all([
    listByPrefix('model:', SUMMARY_MODEL_LIMIT + 1),
    listByPrefix(EVIDENCE_PREFIX, 1000),
    listByPrefix(CONCERN_PREFIX, 1000),
  ]);
  const models = modelPage.values;
  const allEvidence = evidencePage.values;
  const allConcerns = concernPage.values;
  const modelLimitExceeded = models.length > SUMMARY_MODEL_LIMIT;
  const evidenceByModel = new Map();
  const concernsByModel = new Map();
  for (const evidence of allEvidence) {
    const values = evidenceByModel.get(evidence.modelId) || [];
    values.push(evidence);
    evidenceByModel.set(evidence.modelId, values);
  }
  for (const concern of allConcerns) {
    const values = concernsByModel.get(concern.modelId) || [];
    values.push(concern);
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
      evidence: evidence.map(({ title, url }) => ({ title, url })),
      concerns: concerns.map(({ title, issueKey, issueUrl, status }) => ({ title, issueKey, issueUrl, status })),
      openConcerns: openConcerns.map(({ title, issueKey, issueUrl }) => ({ title, issueKey, issueUrl })),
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
    scanCompleteness: {
      models: !modelPage.truncated,
      evidenceLinks: !evidencePage.truncated,
      concerns: !concernPage.truncated,
    },
    ruleDefinitions: [
      'Owner gap: no owner/team is entered on the model record.',
      'Evidence gap: no Confluence page link has been attached in Verity.',
      'Open concern: a concern created in Verity remains unresolved in Verity; this does not sync Jira issue status.',
    ],
    disclaimer: 'These are record completeness checks only. They are not a safety, fairness, legal compliance, or numerical risk assessment. Missing data is unknown, not a pass.',
  };
}

export async function getRovoGovernanceAttention(context) {
  const summary = await getGovernanceAttention();
  const storedIssueRefs = summary.models.flatMap((model) => model.concerns
    .filter((concern) => concern.issueKey)
    .map((concern) => ({ ...concern, modelName: model.name })));
  const issueByKey = new Map(storedIssueRefs.map((concern) => [concern.issueKey, concern]));
  const allIssueKeys = [...issueByKey.keys()];
  const issueKeys = allIssueKeys.slice(0, 25);
  const jiraIssues = await Promise.all(issueKeys.map(async (issueKey) => {
    const concern = issueByKey.get(issueKey);
    try {
      const response = await api.asUser(context?.principal?.accountId).requestJira(
        route`/rest/api/3/issue/${issueKey}?fields=summary%2Cstatus`,
      );
      if (!response.ok) return { issueKey, modelName: concern.modelName, concernTitle: concern.title, verityStatus: concern.status, status: 'Unavailable to this user', statusDetails: `Jira returned HTTP ${response.status}.` };
      const issue = await response.json();
      return { issueKey, modelName: concern.modelName, concernTitle: concern.title, verityStatus: concern.status, summary: issue.fields?.summary || null, status: issue.fields?.status?.name || 'Status unavailable' };
    } catch {
      return { issueKey, modelName: concern.modelName, concernTitle: concern.title, verityStatus: concern.status, status: 'Unavailable to this user', statusDetails: 'Jira did not return issue details.' };
    }
  }));

  return {
    ...summary,
    linkedJiraIssues: jiraIssues,
    jiraIssuesOmitted: allIssueKeys.length > jiraIssues.length,
    disclaimer: `${summary.disclaimer} Jira issue details are requested with the current user's access; inaccessible issues are marked unavailable.`,
  };
}
