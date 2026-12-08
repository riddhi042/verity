# Verity

**AI model governance workspace for engineering teams.** Verity helps a team keep a factual inventory of the AI models it uses, record supporting evidence, and track follow-up work in Jira. Its current checks report missing registry information; they do not score or certify a model.

> **Project status:** Verity currently runs as an Atlassian Forge app inside Jira. A standalone website with a public read-only demo and signed-in workspaces is planned, but is not built or hosted yet. The Java 21 / Spring Boot service is an independent starter and is not connected to the Forge app.

## What Verity does today

- **Model registry:** Users enter model name, provider, version, business purpose, owner/team, and deployment stage. Records are stored in Forge app storage for that Jira installation.
- **Impact analysis:** Reports three record-completeness checks: no owner/team recorded, no Confluence evidence link attached in Verity, and an open Verity concern. These are data gaps, not model risk scores.
- **Evidence links:** Users can attach and remove Confluence page URLs for a model. Verity stores the URL and title; it does not fetch or verify the page content or access permissions.
- **Jira concerns:** Raising a concern creates a real Jira Task in a project where the current user can create issues. Verity saves the issue link with the model. Marking the concern resolved in Verity does not transition or close the Jira issue.
- **Rovo agent:** The `Verity Governance` agent is configured with a read-only action that reports stored model gaps and linked Jira issue status visible to the user. Rovo must be enabled on the site. Live availability of the agent has not yet been confirmed on every installation.
- **Java backend starter:** A separate Java 21 / Spring Boot service currently exposes only `GET /api/health`. The frontend and Forge functions do not call it yet.

## Screenshots

These screenshots show the current Jira-hosted app with one user-entered FlashRead record. The impact view reports only that no Confluence evidence link has been attached in Verity; it does not assess FlashRead or Gemma's behavior.

### Model registry

![Verity model registry showing the FlashRead document assistant record](docs/screenshots/model-registry-flashread.png)

### Impact analysis

![Verity impact analysis showing the missing evidence-link record gap](docs/screenshots/impact-analysis-flashread.png)

## What Verity does not do

- It does not scan a website, repository, or running model.
- It does not run model evaluations or calculate a numerical risk score.
- It does not determine whether a model is safe, fair, legal, or compliant.
- It does not read Confluence page contents from a stored URL.
- It does not synchronize Jira issue transitions back into Verity.
- It does not include seeded or fabricated model records, findings, scores, reviews, actions, or activity.

An empty value means **unknown or not recorded**, not zero risk and not a passing assessment.

## Current access and planned website

The deployed development app is available only through the Atlassian Jira site where it is installed, and people viewing it need access to that site. The source code being public on GitHub does not make the running Forge app a public website.

The planned standalone version is intended to have:

1. A public, read-only demo that does not expose workspace records.
2. Sign-in for users who manage their own workspace records.
3. A React + TypeScript web client connected to a secured API, with the Java 21 / Spring Boot service developed into the risk-engine boundary.
4. Forge retained as the Jira integration. The standalone site and Forge app will need an authenticated service boundary before sharing backend capabilities.

The standalone site, authentication, database, hosted Spring Boot API, and service-to-service authorization are not implemented yet. See [architecture](docs/architecture.md) and [current limitations](docs/limitations.md).

## Architecture

```text
Jira-hosted app today
React + TypeScript Custom UI
        │ @forge/bridge
        ▼
Forge resolver / functions ───────► Jira REST API (under current user's access)
        │
        └─────────────────────────► Forge KVS (records scoped to this installation)

Future risk engine
Forge resolver ── authenticated request ──► Java 21 / Spring Boot API

Future standalone website
React web client ── signed-in API request ──► secured backend and persistent storage
```

The Forge resolver is the trusted boundary for Atlassian access. Browser code must not contain Atlassian credentials or backend secrets. Risk-domain request and response types should remain independent of Forge SDK types so the future engine can be developed separately. More detail is in [architecture.md](docs/architecture.md).

## Repository layout

```text
verity/
├── backend/                  # Java 21 / Spring Boot starter service
├── docs/                     # Architecture, limitations, and screenshots
│   └── screenshots/
├── examples/                 # Policy explaining the no-fixture-data approach
├── src/                      # Forge resolver, registry, and governance functions
├── static/verity/            # React + TypeScript Custom UI
├── manifest.yml              # Forge modules, permissions, and UI resource
├── package.json              # Root build scripts and Forge dependencies
└── README.md
```

## Requirements

- Node.js 24 for the Forge runtime and Custom UI toolchain
- Forge CLI, authenticated to the Atlassian account that owns the app
- An Atlassian Jira site for installing and exercising the Forge app
- Java 21 and Maven 3.6.3 or newer to run the separate Spring Boot starter

## Run the Custom UI preview locally

From the repository root, install the UI dependencies once and start Vite:

```powershell
npm --prefix static/verity install
npm --prefix static/verity run start
```

Open <http://127.0.0.1:3000>. This is a local visual preview. Forge bridge calls, Jira access, and Forge storage work in the Jira-hosted installation; the local preview is not connected to those services.

Build the Custom UI bundle with:

```powershell
npm run build
```

The bundle is written to `static/verity/build`, which is the resource path configured in `manifest.yml`.

## Run the Spring Boot starter

With Java 21 and Maven available on `PATH`:

```powershell
cd backend
mvn spring-boot:run
```

The service listens on port `8081`. Its only implemented endpoint is <http://localhost:8081/api/health>. It does not yet store model data, perform risk analysis, or connect to Forge. If Maven needs project-specific settings in your environment, use your local settings file; do not commit credentials or machine-specific paths.

## Develop and deploy the Forge app

Log in using the Forge CLI and an Atlassian API token. Do not place the token in source code or commit it. From the repository root:

```powershell
npm install
npm --prefix static/verity install
npm run build
forge lint
forge deploy -e development
```

For a first install, install the development version on a Jira site:

```powershell
forge install --site <your-site>.atlassian.net --product Jira -e development
```

After changing manifest scopes, deploy and upgrade the existing installation so Jira grants the new permissions:

```powershell
forge install --upgrade --site <your-site>.atlassian.net --product Jira -e development
```

The CLI may prompt for confirmation. Review scope and billing prompts before accepting. A deploy updates the selected Forge environment; an install connects that environment to a Jira site. See Atlassian's [Forge development guide](https://developer.atlassian.com/platform/forge/getting-started/) for current CLI setup details.

## Update the GitHub repository

After making and reviewing local changes, commit and push them to the `main` branch:

```powershell
git status
git add <changed-files>
git commit -m "Describe the change"
git push origin main
```

Pushing source code to GitHub does not deploy the Forge app. Run the Forge build/deploy steps separately when you want the changed app available in Jira.

## Cost notes

GitHub public repository hosting is separate from Forge hosting. Forge has monthly free usage allowances; usage above an allowance can be billed, and development usage counts. Check **Developer Console → Usage and charges** and Atlassian's [Forge platform pricing](https://developer.atlassian.com/platform/forge/forge-platform-pricing/) for current allowances and rates. Rovo usage and account eligibility are subject to Atlassian's current Rovo terms and limits.

## License

Verity is distributed under the MIT License. See [LICENSE](LICENSE).
