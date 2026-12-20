import { invoke } from '@forge/bridge';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';

type ModelRecord = { id: string; name: string; provider: string; version: string; owner: string; purpose: string };
type EvidenceRecord = { id: string; title: string; url: string; createdAt: string };
type ConcernRecord = {
  id: string; title: string; details: string; status: string; issueKey: string; issueUrl: string; createdAt: string;
  jiraStatus?: string | null; jiraStatusNote?: string | null;
};
type GovernanceModel = {
  id: string; name: string; provider: string; version: string; owner: string | null;
  evidence: Array<{ title: string; url: string }>;
  openConcerns: Array<{ title: string; issueKey: string; issueUrl: string }>;
  attentionReasons: string[];
};
type AttentionResponse = {
  models: GovernanceModel[]; modelCount: number; modelsOmitted: boolean; evidenceRecordsOmitted: boolean; concernRecordsOmitted: boolean;
  scanCompleteness: { models: boolean; evidenceLinks: boolean; concerns: boolean; jiraStatuses?: boolean };
  ruleDefinitions: string[]; disclaimer: string; error?: string;
};
type ModelPage = { models: ModelRecord[]; error?: string };
type EvidenceResponse = { evidence?: EvidenceRecord[]; error?: string };
type ConcernResponse = { concerns?: ConcernRecord[]; concern?: ConcernRecord; error?: string };
type MutationResponse = { evidence?: EvidenceRecord; concern?: ConcernRecord; removed?: boolean; error?: string };
type ResponseBody<T> = T | { body: T } | void;

function unwrap<T>(response: ResponseBody<T>): T | undefined {
  if (!response) return undefined;
  if (typeof response === 'object' && 'body' in response) return (response as { body: T }).body;
  return response as T;
}

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

// Plain-language status for a concern, based on Verity and the live Jira status.
function concernStatusLabel(item: ConcernRecord) {
  if (item.status === 'open') {
    if (item.jiraStatus) return 'Open \u00B7 Jira status: ' + item.jiraStatus;
    if (item.jiraStatusNote) return 'Open \u00B7 Jira status unavailable';
    return 'Open';
  }
  if (item.status === 'resolved-in-jira') {
    return item.jiraStatus ? 'Closed in Jira \u00B7 ' + item.jiraStatus : 'Closed in Jira';
  }
  return 'Marked resolved in Verity';
}

function useAttention() {
  const [data, setData] = useState<AttentionResponse>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = async () => {
    setLoading(true);
    setError('');
    try {
      const response = unwrap(await invoke<Record<string, never>, AttentionResponse>('getGovernanceAttention', {}));
      if (!response || response.error) throw new Error(response?.error || 'Governance records could not be loaded.');
      setData(response);
    } catch {
      setError('Could not load governance records. Open Verity from the Jira installation and try again.');
    } finally { setLoading(false); }
  };
  useEffect(() => { void reload(); }, []);
  return { data, loading, error, reload };
}

export function OverviewPage({ onNavigate }: { onNavigate: (section: 'Model registry' | 'Impact analysis' | 'Evidence & actions') => void }) {
  const { data, loading, error, reload } = useAttention();
  const models = data?.models || [];
  const evidenceCount = models.reduce((count, model) => count + model.evidence.length, 0);
  const concernCount = models.reduce((count, model) => count + model.openConcerns.length, 0);
  const gapCount = models.reduce((count, model) => count + model.attentionReasons.length, 0);
  const attentionModels = [...models].filter((model) => model.attentionReasons.length > 0)
    .sort((a, b) => b.attentionReasons.length - a.attentionReasons.length).slice(0, 5);

  if (loading) return <div className="governance-page"><section className="panel governance-panel"><div className="governance-loading">Loading records from this Verity installation&hellip;</div></section></div>;
  if (error || !data) return <div className="governance-page"><div className="governance-error" role="alert">{error}<button className="secondary-button" onClick={() => void reload()}>Retry</button></div></div>;

  return <div className="governance-page overview-data-page">
    <div className="governance-intro"><p>Only model records, links, and concerns entered in this installation are shown. Sample records, if loaded, are labeled [Sample].</p><button className="text-button" onClick={() => onNavigate('Model registry')}>Open model registry &rarr;</button></div>
    <section className="metric-grid" aria-label="Recorded governance data">
      {[['MODEL RECORDS', String(data.modelCount), 'Entered in this workspace'], ['EVIDENCE LINKS', String(evidenceCount), 'Confluence URLs attached'], ['GOVERNANCE GAPS', String(gapCount), 'Based on the listed checks'], ['OPEN CONCERNS', String(concernCount), 'Linked Jira issue not done']].map(([label, value, foot]) => <article className="metric-card" key={label}><div className="metric-top">{label}</div><div className="metric-value">{value}</div><div className="metric-foot">{foot}</div></article>)}
    </section>
    {(!data.scanCompleteness.models || !data.scanCompleteness.evidenceLinks || !data.scanCompleteness.concerns) && <div className="governance-error" role="status">Some records are outside this scan&apos;s limits. Missing information is marked unknown, not clear.</div>}
    {data.scanCompleteness.jiraStatuses === false && <div className="governance-error" role="status">Some Jira issue statuses could not be checked. Those concerns use their Verity status.</div>}
    {models.length === 0 ? <section className="panel governance-empty"><span className="empty-icon">&#9675;</span><h2>No model records yet</h2><p>Register a model to start tracking ownership, evidence links, and concerns.</p><button className="primary-button" onClick={() => onNavigate('Model registry')}>Open model registry</button></section> : <section className="panel overview-attention-panel">
      <div className="linked-panel-heading"><div><h2>Models with recorded gaps</h2><p>{gapCount} gap{gapCount === 1 ? '' : 's'} across {models.length} model record{models.length === 1 ? '' : 's'}</p></div><button className="text-button" onClick={() => onNavigate('Impact analysis')}>View checks &rarr;</button></div>
      {attentionModels.length === 0 ? <div className="linked-empty"><b>No gaps found by these checks</b><span>This is not a safety, fairness, or compliance assessment.</span></div> : <div className="overview-model-list">{attentionModels.map((model) => <article key={model.id}><div><b>{model.name}</b><small>{model.provider} &middot; v{model.version}</small></div><span>{model.attentionReasons.join(' ')}</span></article>)}</div>}
      <p className="overview-disclaimer">A model with no recorded gaps is not necessarily safe, fair, or compliant. Missing information remains unknown.</p>
    </section>}
    <button className="text-button overview-links" onClick={() => onNavigate('Evidence & actions')}>Manage Confluence links and Jira concerns &rarr;</button>
  </div>;
}

export function ImpactAnalysisPage() {
  const { data, loading, error, reload } = useAttention();
  if (loading) return <section className="panel governance-panel"><div className="governance-loading">Loading recorded governance checks&hellip;</div></section>;
  if (error || !data) return <section className="panel governance-panel"><div className="governance-error" role="alert">{error}<button className="secondary-button" onClick={() => void reload()}>Retry</button></div></section>;

  const totalGaps = data.models.reduce((count, model) => count + model.attentionReasons.length, 0);

  return <div className="governance-page">
    <div className="governance-intro"><p>These are transparent record-completeness checks, not a model safety or compliance rating.</p><button className="secondary-button" onClick={() => void reload()}>Refresh checks</button></div>
    {data.models.length === 0 ? <section className="panel governance-empty"><span className="empty-icon">&#9675;</span><h2>No model records to review</h2><p>Add a model to the registry to see checks based on the information you enter.</p></section> : <>
      <div className="governance-summary"><b>{totalGaps}</b><span>recorded {totalGaps === 1 ? 'gap' : 'gaps'} across {data.modelCount} model {data.modelCount === 1 ? 'record' : 'records'}</span></div>
      {(!data.scanCompleteness.models || !data.scanCompleteness.evidenceLinks || !data.scanCompleteness.concerns) && <div className="governance-error" role="status">Some records are outside this scan&apos;s limits. Missing information is marked unknown, not clear.</div>}
      {data.scanCompleteness.jiraStatuses === false && <div className="governance-error" role="status">Some Jira issue statuses could not be checked. Those concerns use their Verity status.</div>}
      <section className="check-list" aria-label="Model governance checks">
        {data.models.map((model) => <article className="panel check-card" key={model.id}>
          <div className="check-heading"><div><h2>{model.name}</h2><p>{model.provider} &middot; v{model.version}</p></div><span className={model.attentionReasons.length ? 'check-status attention' : 'check-status clear'}>{model.attentionReasons.length ? `${model.attentionReasons.length} item${model.attentionReasons.length === 1 ? '' : 's'} to review` : 'No gaps recorded'}</span></div>
          {model.attentionReasons.length ? <ul>{model.attentionReasons.map((reason) => <li key={reason}>{reason}</li>)}</ul> : <p className="check-clear-copy">The three configured record checks found no gaps. This is not evidence that the model is safe, fair, or compliant.</p>}
          {model.openConcerns.length > 0 && <div className="linked-concerns">{model.openConcerns.map((concern) => <span key={`${concern.issueKey}-${concern.title}`}>{concern.title}{concern.issueKey ? ` \u00B7 ${concern.issueKey}` : ''}</span>)}</div>}
        </article>)}
      </section>
      {data.modelsOmitted && <p className="governance-footnote">The summary is limited to the first 100 models. Narrowing the registry will be available in a later increment.</p>}
    </>}
    <section className="panel rules-panel"><h2>Checks used</h2><ul>{data.ruleDefinitions.map((rule) => <li key={rule}>{rule}</li>)}</ul><p>{data.disclaimer}</p></section>
  </div>;
}

export function EvidenceActionsPage() {
  const [models, setModels] = useState<ModelRecord[]>([]);
  const [modelId, setModelId] = useState('');
  const [evidence, setEvidence] = useState<EvidenceRecord[]>([]);
  const [concerns, setConcerns] = useState<ConcernRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [concernOpen, setConcernOpen] = useState(false);
  const [evidenceForm, setEvidenceForm] = useState({ title: '', url: '' });
  const [concernForm, setConcernForm] = useState({ projectKey: '', title: '', details: '' });

  async function loadModels() {
    const response = unwrap(await invoke<{ cursor?: string }, ModelPage>('listModels', {}));
    if (!response || response.error) throw new Error(response?.error || 'Model records could not be loaded.');
    setModels(response.models);
    setModelId((current) => response.models.some((model) => model.id === current) ? current : response.models[0]?.id || '');
  }

  async function loadRelated(targetId = modelId) {
    if (!targetId) { setEvidence([]); setConcerns([]); return; }
    const [evidenceResponse, concernResponse] = await Promise.all([
      invoke<{ modelId: string }, EvidenceResponse>('listModelEvidence', { modelId: targetId }),
      invoke<{ modelId: string }, ConcernResponse>('listModelConcerns', { modelId: targetId }),
    ]);
    const evidenceData = unwrap(evidenceResponse);
    const concernData = unwrap(concernResponse);
    if (evidenceData?.error || concernData?.error || !evidenceData || !concernData) throw new Error(evidenceData?.error || concernData?.error || 'Linked records could not be loaded.');
    setEvidence(evidenceData.evidence || []);
    setConcerns(concernData.concerns || []);
  }

  useEffect(() => {
    void loadModels().catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Model records could not be loaded.'))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { if (modelId) void loadRelated(modelId).catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Linked records could not be loaded.')); }, [modelId]);

  const selectedModel = useMemo(() => models.find((model) => model.id === modelId), [models, modelId]);

  async function submitEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError('');
    try {
      const response = unwrap(await invoke<{ modelId: string; title: string; url: string }, MutationResponse>('addModelEvidence', { modelId, ...evidenceForm }));
      if (!response?.evidence) throw new Error(response?.error || 'Evidence could not be saved.');
      setEvidence((current) => [response.evidence!, ...current]);
      setEvidenceForm({ title: '', url: '' }); setEvidenceOpen(false);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : 'Evidence could not be saved.'); }
    finally { setSaving(false); }
  }

  async function removeEvidence(evidenceId: string) {
    setSaving(true); setError('');
    try {
      const response = unwrap(await invoke<{ modelId: string; evidenceId: string }, MutationResponse>('removeModelEvidence', { modelId, evidenceId }));
      if (!response?.removed) throw new Error(response?.error || 'Evidence link could not be removed.');
      setEvidence((current) => current.filter((item) => item.id !== evidenceId));
    } catch (removeError) { setError(removeError instanceof Error ? removeError.message : 'Evidence link could not be removed.'); }
    finally { setSaving(false); }
  }

  async function submitConcern(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError('');
    try {
      const response = unwrap(await invoke<{ modelId: string; projectKey: string; title: string; details: string }, ConcernResponse>('createModelConcern', { modelId, ...concernForm }));
      if (!response?.concern) throw new Error(response?.error || 'The Jira issue could not be created.');
      setConcerns((current) => [response.concern!, ...current]);
      setConcernForm({ projectKey: '', title: '', details: '' }); setConcernOpen(false);
    } catch (createError) { setError(createError instanceof Error ? createError.message : 'The Jira issue could not be created.'); }
    finally { setSaving(false); }
  }

  async function markResolved(concernId: string) {
    setSaving(true); setError('');
    try {
      const response = unwrap(await invoke<{ modelId: string; concernId: string }, ConcernResponse>('resolveModelConcern', { modelId, concernId }));
      if (!response?.concern) throw new Error(response?.error || 'The concern could not be updated.');
      setConcerns((current) => current.map((item) => item.id === concernId ? response.concern! : item));
    } catch (resolveError) { setError(resolveError instanceof Error ? resolveError.message : 'The concern could not be updated.'); }
    finally { setSaving(false); }
  }

  if (loading) return <section className="panel governance-panel"><div className="governance-loading">Loading models and linked records&hellip;</div></section>;

  return <div className="governance-page">
    {error && <div className="governance-error" role="alert">{error}<button className="text-button" onClick={() => { setError(''); void loadModels().then(() => loadRelated()); }}>Retry</button></div>}
    {models.length === 0 ? <section className="panel governance-empty"><span className="empty-icon">&#9675;</span><h2>Add a model first</h2><p>Evidence and concerns are attached to a model record. Create one in Model registry, then return here.</p></section> : <>
      <div className="governance-intro"><p>Attach a Confluence page link or raise a concern that creates a real Jira issue in the project you choose.</p><label className="model-picker">Model<select value={modelId} onChange={(event) => setModelId(event.target.value)}>{models.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}</select></label></div>
      {selectedModel && <div className="linked-model-meta">{selectedModel.provider} &middot; v{selectedModel.version}{selectedModel.owner ? ` \u00B7 Owner: ${selectedModel.owner}` : ' \u00B7 No owner recorded'}</div>}
      <div className="evidence-action-grid">
        <section className="panel linked-record-panel"><div className="linked-panel-heading"><div><h2>Confluence evidence</h2><p>{evidence.length} linked {evidence.length === 1 ? 'page' : 'pages'}</p></div><button className="primary-button" onClick={() => setEvidenceOpen((value) => !value)}>+ Add page link</button></div>
          {evidence.length === 0 ? <div className="linked-empty"><b>No evidence links yet</b><span>Attach a page containing a model card, assessment, or other review evidence.</span></div> : <ul className="linked-list">{evidence.map((item) => <li key={item.id}><div><a href={item.url} target="_blank" rel="noreferrer">{item.title}</a><small>Linked {dateLabel(item.createdAt)}</small></div><button className="remove-link" disabled={saving} onClick={() => void removeEvidence(item.id)}>Remove</button></li>)}</ul>}
          {evidenceOpen && <form className="inline-form" onSubmit={submitEvidence}><label>Page title<input required maxLength={160} value={evidenceForm.title} onChange={(event) => setEvidenceForm({ ...evidenceForm, title: event.target.value })} /></label><label>Confluence page URL<input required type="url" placeholder="https://your-site.atlassian.net/wiki/..." value={evidenceForm.url} onChange={(event) => setEvidenceForm({ ...evidenceForm, url: event.target.value })} /></label><p>The link is stored as provided; Verity does not read or verify page contents or your access to it.</p><div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEvidenceOpen(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? 'Saving\u2026' : 'Attach link'}</button></div></form>}
        </section>
        <section className="panel linked-record-panel"><div className="linked-panel-heading"><div><h2>Concerns &amp; Jira issues</h2><p>{concerns.filter((item) => item.status === 'open').length} open</p></div><button className="primary-button" onClick={() => setConcernOpen((value) => !value)}>+ Raise concern</button></div>
          {concerns.length === 0 ? <div className="linked-empty"><b>No concerns recorded</b><span>Raising a concern creates a Jira Task and links it to this model.</span></div> : <ul className="linked-list concerns-list">{concerns.map((item) => <li key={item.id}><div><strong>{item.title}</strong><small>{item.details}</small><small>{item.issueUrl ? <a href={item.issueUrl} target="_blank" rel="noreferrer">{item.issueKey} in Jira &#8599;</a> : `Jira issue ${item.issueKey}`} &middot; {concernStatusLabel(item)}</small></div>{item.status === 'open' && <button className="remove-link" disabled={saving} onClick={() => void markResolved(item.id)}>Mark resolved here</button>}</li>)}</ul>}
          {concernOpen && <form className="inline-form" onSubmit={submitConcern}><label>Jira project key<input required maxLength={10} placeholder="DEMO" value={concernForm.projectKey} onChange={(event) => setConcernForm({ ...concernForm, projectKey: event.target.value.toUpperCase() })} /><small>Use a project where you have permission to create issues. Verity creates a Task.</small></label><label>Concern title<input required maxLength={180} value={concernForm.title} onChange={(event) => setConcernForm({ ...concernForm, title: event.target.value })} /></label><label>Details<textarea required maxLength={2000} rows={3} value={concernForm.details} onChange={(event) => setConcernForm({ ...concernForm, details: event.target.value })} /></label><p>Verity creates the Jira issue using your Jira access and saves its link. When the Jira issue is closed, the concern closes here too. &quot;Mark resolved here&quot; only updates Verity and does not change Jira.</p><div className="form-actions"><button type="button" className="secondary-button" onClick={() => setConcernOpen(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? 'Creating Jira issue\u2026' : 'Create Jira Task'}</button></div></form>}
        </section>
      </div>
    </>}
  </div>;
}
