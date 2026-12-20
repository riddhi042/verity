import { useState } from 'react';
import { invoke } from '@forge/bridge';

type Target = 'Overview' | 'Model registry' | 'Impact analysis' | 'Evidence & actions';

type Props = {
  onNavigate: (section: Target) => void;
};

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M3.5 10.5l7-7M4.5 3.5h6v6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="6.25" stroke="currentColor" strokeWidth="1.2" />
      <path d="M4.3 7.2l1.9 1.9 3.5-3.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <path d="M19 7l12 6.2-12 6.2L7 13.2 19 7z" fill="#04130a" opacity=".92" />
      <path d="M7 19.2l12 6.2 12-6.2" stroke="#04130a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity=".75" />
      <path d="M7 25l12 6.2L31 25" stroke="#04130a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity=".5" />
    </svg>
  );
}

type SampleResult = { error?: string; created?: number; removed?: number };

export default function HomePage({ onNavigate }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function runSample(action: 'loadSampleWorkspace' | 'clearSampleWorkspace') {
    setBusy(true);
    setMessage('');
    try {
      const result = (await invoke(action)) as SampleResult;
      if (result?.error) {
        setMessage(result.error);
      } else if (action === 'loadSampleWorkspace') {
        setMessage('Added ' + String(result?.created ?? 0) + ' sample models, marked [Sample]. Open the registry to see them.');
      } else {
        setMessage('Removed ' + String(result?.removed ?? 0) + ' sample models.');
      }
    } catch {
      setMessage('That did not work. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-badge">
          <i />
          Built on Atlassian Forge, inside Jira and Confluence
        </div>
        <h1>
          Know every AI model your team <span className="accent">relies on.</span>
        </h1>
        <p className="hero-lead">
          Verity keeps a factual inventory of the AI models in use, links the evidence behind each one, and turns
          concerns into Jira work. It reports what is recorded and never guesses.
        </p>
        <div className="hero-actions">
          <button className="btn btn-light" onClick={() => onNavigate('Model registry')}>
            Open the registry
            <span className="btn-arrow"><ArrowIcon /></span>
          </button>
          <button className="btn btn-ghost" onClick={() => onNavigate('Impact analysis')}>
            See what needs attention
          </button>
        </div>
        <p className="hero-note">
          <CheckIcon />
          No sample data unless you load it. Every real record is entered by your team.
        </p>
        <div className="hero-sample">
          <button className="link-button" disabled={busy} onClick={() => runSample('loadSampleWorkspace')}>
            Load sample workspace
          </button>
          <span className="hero-sample-sep" aria-hidden="true" />
          <button className="link-button" disabled={busy} onClick={() => runSample('clearSampleWorkspace')}>
            Clear sample data
          </button>
        </div>
        <p className="hero-sample-msg" role="status" aria-live="polite">{message}</p>
      </section>

      <section className="built-on" aria-label="Works inside">
        <span className="rule" />
        <span className="built-on-label">Works inside</span>
        <ul>
          <li>Jira</li>
          <li>Confluence</li>
          <li>Rovo</li>
        </ul>
        <span className="rule" />
      </section>

      <section className="bento-section">
        <div className="section-head">
          <h2>Everything a model review needs</h2>
          <p>Record the model, attach the proof, track the follow-up.</p>
        </div>

        <div className="bento">
          <article className="tile span-2">
            <div className="tile-visual">
              <div className="glow-icon"><LayersIcon /></div>
            </div>
            <div>
              <h3>Model registry</h3>
              <p>Name, provider, version, purpose, owner and deployment stage for each model.</p>
            </div>
          </article>

          <article className="tile span-2">
            <div className="tile-visual" aria-hidden="true">
              <div className="chip-row">
                <span className="chip">Model</span>
                <span className="link-line" />
                <span className="chip chip-green">Confluence page</span>
              </div>
            </div>
            <div>
              <h3>Evidence links</h3>
              <p>Attach the Confluence pages that back each model. Verity keeps the link, not a copy.</p>
            </div>
          </article>

          <article className="tile span-2">
            <div className="tile-visual" aria-hidden="true">
              <div className="chip-row">
                <span className="chip">Concern</span>
                <span className="link-line" />
                <span className="chip chip-green">Jira task</span>
              </div>
            </div>
            <div>
              <h3>Concerns that reach Jira</h3>
              <p>Raise a concern and Verity creates a Jira task, then keeps the link on the model.</p>
            </div>
          </article>

          <article className="tile span-3">
            <div className="tile-visual" aria-hidden="true">
              <ul className="gap-list">
                <li><span className="dot dot-ok" />Owner or team recorded</li>
                <li><span className="dot dot-gap" />Confluence evidence not attached</li>
                <li><span className="dot dot-ok" />No open concerns</li>
              </ul>
            </div>
            <div>
              <h3>Gaps, not guesses</h3>
              <p>
                Three plain checks show what is missing: an owner, evidence, or an open concern. A model with no gaps
                is not declared safe, and a blank field means unknown.
              </p>
            </div>
          </article>

          <article className="tile span-3">
            <div className="tile-visual" aria-hidden="true">
              <div className="chat">
                <span className="bubble bubble-user">Which registered models need attention?</span>
                <span className="bubble bubble-hint">What evidence is missing for a model?</span>
              </div>
            </div>
            <div>
              <h3>Ask Rovo</h3>
              <p>The Verity Governance agent answers from your registry and reports only what is recorded.</p>
            </div>
          </article>
        </div>
      </section>

      <section className="cta-band">
        <div>
          <h2>Start with one model.</h2>
          <p>Add it to the registry, link its evidence, and see what is still missing.</p>
        </div>
        <button className="btn btn-light" onClick={() => onNavigate('Model registry')}>
          Open the registry
          <span className="btn-arrow"><ArrowIcon /></span>
        </button>
      </section>
    </div>
  );
}
