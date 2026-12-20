import { useEffect, useState } from 'react';
import HomePage from './HomePage';
import ModelRegistryPage from './ModelRegistryPage';
import { EvidenceActionsPage, ImpactAnalysisPage, OverviewPage } from './GovernancePages';

const sections = ['Home', 'Overview', 'Model registry', 'Impact analysis', 'Evidence & actions'] as const;
type Section = (typeof sections)[number];

const tabLabels: Record<Section, string> = {
  Home: 'Home',
  Overview: 'Dashboard',
  'Model registry': 'Registry',
  'Impact analysis': 'Impact',
  'Evidence & actions': 'Evidence',
};

const pageHeadings: Record<Exclude<Section, 'Home'>, { title: string; text: string }> = {
  Overview: {
    title: 'AI governance at a glance',
    text: 'Review model records and known governance follow-up.',
  },
  'Model registry': {
    title: 'Model registry',
    text: 'Register and maintain a factual inventory of the AI models used by this workspace.',
  },
  'Impact analysis': {
    title: 'Impact analysis',
    text: 'See transparent record-completeness checks for registered models.',
  },
  'Evidence & actions': {
    title: 'Evidence and actions',
    text: 'Attach Confluence evidence links and track Jira concerns.',
  },
};

function App() {
  const [section, setSection] = useState<Section>('Home');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [section]);

  return (
    <div className="site">
      <header className="site-header">
        <button className="logo" onClick={() => setSection('Home')} aria-label="Verity home">
          <span className="logo-mark">v</span>
          <span className="logo-word">verity</span>
        </button>
        <nav className="nav-pill" aria-label="Main navigation">
          {sections.map((item) => (
            <button
              key={item}
              className={'nav-tab ' + (section === item ? 'active' : '')}
              onClick={() => setSection(item)}
              aria-current={section === item ? 'page' : undefined}
            >
              {tabLabels[item]}
            </button>
          ))}
        </nav>
        <div className="header-end">
          <button className="btn btn-light btn-sm" onClick={() => setSection('Model registry')}>
            Add a model
          </button>
        </div>
      </header>

      <main className="site-main">
        {section === 'Home' ? (
          <HomePage onNavigate={setSection} />
        ) : (
          <div className="page-body">
            <section className="inner-head">
              <h1>{pageHeadings[section].title}</h1>
              <p>{pageHeadings[section].text}</p>
            </section>
            {section === 'Overview' ? (
              <OverviewPage onNavigate={setSection} />
            ) : section === 'Model registry' ? (
              <ModelRegistryPage />
            ) : section === 'Impact analysis' ? (
              <ImpactAnalysisPage />
            ) : (
              <EvidenceActionsPage />
            )}
          </div>
        )}
      </main>

      <footer className="site-footer">
        Verity reports entered records and linked follow-up. It does not certify model safety or compliance.
      </footer>
    </div>
  );
}

export default App;
