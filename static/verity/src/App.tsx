import { useState } from 'react';
import ModelRegistryPage from './ModelRegistryPage';
import { EvidenceActionsPage, ImpactAnalysisPage, OverviewPage } from './GovernancePages';

const sections = ['Overview', 'Model registry', 'Impact analysis', 'Evidence & actions'] as const;
type Section = (typeof sections)[number];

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
        <div className="sidebar-bottom"><span className="connection-indicator" />Record checks use entered data</div>
      </aside>
      <main className="main-content">
        <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> <b>{section}</b></div><span className="source-status"><i /> Verity records</span></header>
        <div className="page-wrap">
          <section className="page-heading">
            <div><div className="eyebrow">{date} <span className="eyebrow-divider">·</span> GOVERNANCE WORKSPACE</div>
              <h1>{section === 'Overview' ? 'AI governance at a glance' : section}</h1>
              <p>{section === 'Overview' ? 'Review model records and known governance follow-up.' : section === 'Model registry' ? 'Register and maintain a factual inventory of AI models used by this workspace.' : section === 'Impact analysis' ? 'See transparent record-completeness checks for registered models.' : 'Attach Confluence evidence links and track Jira concerns.'}</p>
            </div>
          </section>
          {section === 'Overview' ? <OverviewPage onNavigate={setSection} /> : section === 'Model registry' ? (
            <ModelRegistryPage />
          ) : section === 'Impact analysis' ? <ImpactAnalysisPage /> : <EvidenceActionsPage />}
          <footer>Verity reports entered records and linked follow-up; it does not certify model safety or compliance.</footer>
        </div>
      </main>
    </div>
  );
}

export default App;
