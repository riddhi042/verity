import { useState } from 'react';

type Section = 'Overview' | 'Model registry' | 'Impact analysis' | 'Evidence & actions';

const navigation: { label: Section; icon: string }[] = [
  { label: 'Overview', icon: '◫' },
  { label: 'Model registry', icon: '▤' },
  { label: 'Impact analysis', icon: '⌁' },
  { label: 'Evidence & actions', icon: '▧' },
];

const models = [
  { name: 'Loan eligibility model', team: 'Retail lending · v2.4', status: 'Review needed', tone: 'amber', score: '72', updated: '2 hours ago' },
  { name: 'Support intent router', team: 'Customer operations · v1.8', status: 'Monitored', tone: 'blue', score: '34', updated: 'Yesterday' },
  { name: 'Fraud signal ranker', team: 'Trust & safety · v3.1', status: 'Healthy', tone: 'green', score: '18', updated: 'Dec 04, 2026' },
];

function App() {
  const [section, setSection] = useState<Section>('Overview');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><span className="brand-mark">v</span><span>verity<span className="brand-dot">.</span></span></div>
        <div className="workspace-switch"><span className="workspace-icon">V</span><span><b>Verity workspace</b><small>AI governance</small></span><span className="chevron">⌄</span></div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navigation.map((item) => <button key={item.label} className={`nav-item ${section === item.label ? 'active' : ''}`} onClick={() => setSection(item.label)}><span className="nav-icon">{item.icon}</span>{item.label}{item.label === 'Evidence & actions' && <span className="nav-count">3</span>}</button>)}
        </nav>
        <div className="sidebar-bottom"><div className="nav-label">MANAGE</div><button className="nav-item"><span className="nav-icon">⚙</span>Settings</button><div className="profile"><div className="avatar">RP</div><span><b>Riddhi Powle</b><small>Administrator</small></span><span className="chevron">···</span></div></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> <b>{section}</b></div><div className="topbar-actions"><span className="env-badge"><i /> Demo environment</span><button className="icon-button" aria-label="Notifications">♧<i className="notification-dot" /></button><button className="help-button">? <span>Help</span></button></div></header>
        <div className="page-wrap">
          <section className="page-heading"><div><div className="eyebrow">{new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()} <span className="eyebrow-divider">·</span> YOUR GOVERNANCE SNAPSHOT</div><h1>{section === 'Overview' ? 'Good morning, Riddhi' : section}</h1><p>{section === 'Overview' ? 'Here’s what needs your attention across the AI systems you oversee.' : `A clear view of ${section.toLowerCase()} across your AI systems.`}</p></div><button className="primary-button" onClick={() => setSection('Model registry')}><span>＋</span> Add a model</button></section>

          <div className="demo-notice"><span className="notice-icon">✳</span><span><b>Demo workspace</b> — This dashboard uses sample data. Connect an Atlassian site and configure your models to see live governance insights.</span><button aria-label="Dismiss demo notice">×</button></div>

          <section className="metric-grid" aria-label="Governance summary">
            <article className="metric-card"><div className="metric-top"><span>REGISTERED MODELS</span><span className="metric-icon purple">◈</span></div><div className="metric-value">12</div><div className="metric-foot"><span className="trend positive">↗ 2</span> added this month</div></article>
            <article className="metric-card"><div className="metric-top"><span>NEEDING REVIEW</span><span className="metric-icon orange">⌁</span></div><div className="metric-value">3</div><div className="metric-foot"><span className="trend warning">2 overdue</span><span> · 1 due this week</span></div></article>
            <article className="metric-card"><div className="metric-top"><span>OPEN ACTIONS</span><span className="metric-icon blue">☷</span></div><div className="metric-value">7</div><div className="metric-foot"><span className="trend neutral">4 assigned to you</span></div></article>
            <article className="metric-card"><div className="metric-top"><span>AVERAGE RISK SCORE</span><span className="metric-icon green">◎</span></div><div className="metric-value">41<span className="out-of"> / 100</span></div><div className="metric-foot"><span className="trend positive">↓ 6 pts</span> from last month</div></article>
          </section>

          <section className="content-grid">
            <article className="panel models-panel"><div className="panel-heading"><div><h2>Models to watch</h2><p>Prioritized by risk score and review date</p></div><button className="text-button" onClick={() => setSection('Model registry')}>View registry <span>→</span></button></div>
              <div className="table-wrap"><table><thead><tr><th>MODEL</th><th>STATUS</th><th>RISK</th><th>LAST UPDATED</th><th /></tr></thead><tbody>{models.map((model) => <tr key={model.name}><td><div className="model-name">{model.name}</div><div className="model-team">{model.team}</div></td><td><span className={`status-pill ${model.tone}`}><i />{model.status}</span></td><td><span className="risk-value">{model.score}</span><span className="risk-scale"> / 100</span></td><td className="updated-cell">{model.updated}</td><td className="row-arrow">›</td></tr>)}</tbody></table></div>
            </article>
            <article className="panel actions-panel"><div className="panel-heading"><div><h2>Priority actions</h2><p>Items that may need your attention</p></div><button className="more-button" aria-label="More actions">···</button></div>
              <div className="action-list"><div className="action-item"><span className="action-mark urgent">!</span><div><b>Review fairness assessment</b><p>Loan eligibility model <span>·</span> Due today</p></div><span className="action-chevron">›</span></div><div className="action-item"><span className="action-mark review">◷</span><div><b>Update model documentation</b><p>Support intent router <span>·</span> Due Dec 12</p></div><span className="action-chevron">›</span></div><div className="action-item"><span className="action-mark neutral-mark">↗</span><div><b>Approve change request</b><p>Fraud signal ranker <span>·</span> Due Dec 15</p></div><span className="action-chevron">›</span></div></div><button className="all-actions" onClick={() => setSection('Evidence & actions')}>See all actions <span>→</span></button>
            </article>
          </section>

          <section className="bottom-grid"><article className="panel insight-panel"><div className="insight-symbol">✳</div><div><div className="insight-label">GOVERNANCE INSIGHT <span>DEMO</span></div><h2>One model has a review due today</h2><p>The loan eligibility model is scheduled for a fairness assessment. Start with the open evidence request from the Retail lending team.</p><button className="text-button" onClick={() => setSection('Impact analysis')}>Explore impact analysis <span>→</span></button></div><div className="insight-decoration">◌</div></article><article className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest changes across your workspace</p></div><button className="text-button">View all <span>→</span></button></div><div className="activity-row"><span className="activity-avatar purple-avatar">SK</span><p><b>Sana Khan</b> updated risk profile <b>v2.4</b><small>Loan eligibility model <span>·</span> 2 hours ago</small></p></div><div className="activity-row"><span className="activity-avatar blue-avatar">JM</span><p><b>Jordan Miles</b> added evidence<small>Fraud signal ranker <span>·</span> Yesterday</small></p></div></article></section>
          <footer>Verity helps teams organize AI model oversight. <span>Sample dashboard data for illustration only.</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
