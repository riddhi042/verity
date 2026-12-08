import { invoke } from '@forge/bridge';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';

type DeploymentStage = 'Unspecified' | 'Development' | 'Staging' | 'Production' | 'Retired';

type ModelRecord = {
  id: string;
  name: string;
  provider: string;
  version: string;
  purpose: string;
  owner: string;
  deploymentStage: DeploymentStage;
  createdAt: string;
};

type ModelPageResponse = { models: ModelRecord[]; nextCursor?: string; error?: string };
type CreateModelResponse = { model?: ModelRecord; error?: string };
type CreateModelPayload = Omit<ModelRecord, 'id' | 'createdAt'>;
type ListModelsPayload = { cursor?: string };
type BridgeResponse<T> = T | { body: T; metadata?: unknown } | void;

const stages: DeploymentStage[] = ['Unspecified', 'Development', 'Staging', 'Production', 'Retired'];

function unwrap<T>(response: BridgeResponse<T>): T | undefined {
  if (!response) return undefined;
  if (typeof response === 'object' && 'body' in response) return (response as { body: T }).body;
  return response as T;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
}

function ModelRegistryPage() {
  const [models, setModels] = useState<ModelRecord[]>([]);
  const [nextCursor, setNextCursor] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pageError, setPageError] = useState('');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState<CreateModelPayload>({
    name: '', provider: '', version: '', purpose: '', owner: '', deploymentStage: 'Unspecified',
  });

  async function loadModels(cursor?: string) {
    const append = Boolean(cursor);
    setPageError('');
    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const response = unwrap(await invoke<ListModelsPayload, ModelPageResponse>('listModels', cursor ? { cursor } : {}));
      if (!response || response.error) throw new Error(response?.error || 'Model records could not be loaded.');
      setModels((current) => append ? [...current, ...response.models] : response.models);
      setNextCursor(response.nextCursor);
    } catch {
      setPageError('Model storage is not available in this view. Open Verity from its Jira development installation and try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  useEffect(() => { void loadModels(); }, []);

  const visibleModels = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return models;
    return models.filter((model) => [model.name, model.provider, model.version, model.purpose, model.owner]
      .some((value) => value.toLowerCase().includes(query)));
  }, [models, search]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const response = unwrap(await invoke<CreateModelPayload, CreateModelResponse>('createModel', form));
      if (!response?.model) throw new Error(response?.error || 'The model record could not be saved.');
      setModels((current) => [response.model!, ...current]);
      setForm({ name: '', provider: '', version: '', purpose: '', owner: '', deploymentStage: 'Unspecified' });
      setFormOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'The model record could not be saved. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="registry-page" aria-label="Model registry">
      <div className="registry-toolbar">
        <p>Records entered here are stored for this Jira app installation. Verity does not infer a risk rating from registry details.</p>
        <button className="primary-button" onClick={() => { setFormError(''); setFormOpen(true); }}><span>＋</span> Register model</button>
      </div>

      {pageError && <div className="registry-error" role="alert"><span>{pageError}</span><button className="text-button" onClick={() => void loadModels()}>Retry</button></div>}

      <section className="panel registry-panel">
        <div className="registry-list-heading">
          <div><h2>Registered models</h2><p>{loading ? 'Loading records…' : `${models.length} ${models.length === 1 ? 'record' : 'records'} in this workspace`}</p></div>
          {models.length > 0 && <label className="registry-search"><span className="sr-only">Search models</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search models" /></label>}
        </div>

        {loading ? <div className="registry-loading" role="status">Loading model records…</div> : models.length === 0 ? (
          <div className="registry-empty"><span className="empty-icon" aria-hidden="true">○</span><h3>No model records</h3><p>No model records have been entered for this workspace.</p><button className="text-button" onClick={() => setFormOpen(true)}>Register the first model →</button></div>
        ) : visibleModels.length === 0 ? (
          <div className="registry-empty compact"><h3>No matching models</h3><p>Try another search term.</p></div>
        ) : (
          <div className="registry-table-wrap">
            <table className="registry-table">
              <thead><tr><th>MODEL</th><th>PROVIDER / VERSION</th><th>BUSINESS PURPOSE</th><th>OWNER / TEAM</th><th>DEPLOYMENT</th><th>ADDED</th></tr></thead>
              <tbody>{visibleModels.map((model) => (
                <tr key={model.id}>
                  <td><strong>{model.name}</strong></td>
                  <td>{model.provider}<small>v{model.version}</small></td>
                  <td className="purpose-cell">{model.purpose}</td>
                  <td>{model.owner || 'Not provided'}</td>
                  <td><span className="deployment-badge">{model.deploymentStage}</span></td>
                  <td>{formatDate(model.createdAt)}</td>
                </tr>
              ))}</tbody>
            </table>
            {nextCursor && !search.trim() && <div className="registry-pagination"><button className="secondary-button" disabled={loadingMore} onClick={() => void loadModels(nextCursor)}>{loadingMore ? 'Loading…' : 'Load more records'}</button></div>}
          </div>
        )}
      </section>

      <p className="registry-footnote">A registry record documents what was entered by a workspace user. It is not an independent verification or risk assessment.</p>

      {formOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setFormOpen(false); }}>
        <section className="registry-dialog" role="dialog" aria-modal="true" aria-labelledby="register-title">
          <div className="dialog-heading"><div><h2 id="register-title">Register a model</h2><p>Enter known details. Unknown fields can stay blank or unspecified.</p></div><button className="dialog-close" aria-label="Close" disabled={saving} onClick={() => setFormOpen(false)}>×</button></div>
          <form onSubmit={handleSubmit}>
            <label>Model name <input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <div className="form-row"><label>Provider <input required maxLength={120} value={form.provider} onChange={(event) => setForm({ ...form, provider: event.target.value })} /></label><label>Version <input required maxLength={80} value={form.version} onChange={(event) => setForm({ ...form, version: event.target.value })} /></label></div>
            <label>Business purpose <textarea required maxLength={500} rows={3} value={form.purpose} onChange={(event) => setForm({ ...form, purpose: event.target.value })} /></label>
            <div className="form-row"><label>Owner or team <input maxLength={120} value={form.owner} onChange={(event) => setForm({ ...form, owner: event.target.value })} /></label><label>Deployment stage <select value={form.deploymentStage} onChange={(event) => setForm({ ...form, deploymentStage: event.target.value as DeploymentStage })}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></label></div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="dialog-actions"><button type="button" className="secondary-button" disabled={saving} onClick={() => setFormOpen(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : 'Save model record'}</button></div>
          </form>
        </section>
      </div>}
    </section>
  );
}

export default ModelRegistryPage;
