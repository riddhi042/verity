import { useState } from 'react';
import ModelRegistryPage from './ModelRegistryPage';

const sections = ['Overview', 'Model registry', 'Impact analysis', 'Evidence & actions'] as const;
type Section = (typeof sections)[number];

const emptyCopy: Record<'Impact analysis' | 'Evidence & actions', { title: string; detail: string }> = {
  'Impact analysis': {
    title: 'No analyses available',
    detail: 'Analysis needs model records, governance evidence, and the risk engine. None are connected yet.',
  },
  'Evidence & actions': {
    title: 'No evidence sources or actions',
    detail: 'Jira and Confluence retrieval and remediation actions are not configured. Verity is not reading workspace content.',
  },
};

function App() {
  const [section, setSection] = useState<Section>('Overview');
  const date = new Intl.DateTimeFormat('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  }).format(new Date()).toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><span className="brand-mark">v</span><span>verity<span className="brand-dot">.</span></span></div>
        <div className="workspace-switch"><span className="workspace-icon">V</span><span><b>Verity workspace</b><small>AI governance</small></span></div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {sections.map((item) => (
            <button key={item} className={'nav-item ' + (section === item ? 'active' : '')} onClick={() => setSection(item)} aria-current={section === item ? 'page' : undefined}>
              <span className="nav-icon" aria-hidden="true">{item === 'Overview' ? '◫' : item === 'Model registry' ? '▤' : item === 'Impact analysis' ? '⌁' : '▧'}</span>{item}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><span className="connection-indicator" />No data sources connected</div>
      </aside>
      <main className="main-content">
        <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> <b>{section}</b></div><span className="source-status"><i /> No data sources</span></header>
        <div className="page-wrap">
          <section className="page-heading">
            <div><div className="eyebrow">{date} <span className="eyebrow-divider">·</span> GOVERNANCE WORKSPACE</div>
              <h1>{section === 'Overview' ? 'AI governance at a glance' : section}</h1>
              <p>{section === 'Overview' ? 'Connect real model records and evidence to begin.' : section === 'Model registry' ? 'Register and maintain a factual inventory of AI models used by this workspace.' : 'This section will show verified workspace data when configured.'}</p>
            </div>
          </section>
          {section === 'Overview' ? (
            <>
              <div className="connection-notice" role="status"><b>No data is connected.</b> These empty states do not mean risk is zero.</div>
              <section className="metric-grid" aria-label="Data availability">
                {[
                  ['MODEL RECORDS', 'Not configured'],
                  ['EVIDENCE SOURCES', 'Not connected'],
                  ['RISK FINDINGS', 'Not evaluated'],
                  ['REMEDIATION ACTIONS', 'Not configured'],
                ].map(([label, value]) => (
                  <article className="metric-card" key={label}><div className="metric-top">{label}</div><div className="metric-value unavailable">—</div><div className="metric-foot">{value}</div></article>
                ))}
              </section>
              <section className="content-grid">
                <article className="panel"><div className="panel-heading"><div><h2>Model registry</h2><p>Model records available to this workspace</p></div><button className="text-button" onClick={() => setSection('Model registry')}>Open registry <span>→</span></button></div><EmptyState title="No model records">No models have been registered or imported.</EmptyState></article>
                <article className="panel"><div className="panel-heading"><div><h2>Evidence & actions</h2><p>Verified sources and follow-up work</p></div><button className="text-button" onClick={() => setSection('Evidence & actions')}>View section <span>→</span></button></div><EmptyState title="Nothing connected">No evidence or remediation records are available.</EmptyState></article>
              </section>
              <section className="panel note-panel"><div className="insight-label">DATA STATUS</div><h2>Unknown values stay unknown</h2><p>Verity will only display findings derived from connected source records. Missing data is not evidence that a model is safe, fair, or compliant.</p></section>
            </>
          ) : section === 'Model registry' ? (
            <ModelRegistryPage />
          ) : (
            <section className="panel section-empty"><EmptyState title={emptyCopy[section].title}>{emptyCopy[section].detail}</EmptyState></section>
          )}
          <footer>Governance information will appear only when supported by configured source records.</footer>
        </div>
      </main>
    </div>
  );
}

function EmptyState({ title, children }: { title: string; children: string }) {
  return <div className="empty-state"><span className="empty-icon" aria-hidden="true">○</span><h3>{title}</h3><p>{children}</p></div>;
}

export default App;
