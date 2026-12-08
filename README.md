# Verity

AI governance workspace for engineering teams. This repository contains a Forge Custom UI, a user-entered model registry, Jira concern creation, Confluence evidence links, deterministic record-completeness checks, and a Rovo agent that reports stored records. A separate Java 21 Spring Boot risk-engine service remains the next architecture stage; it is not yet connected to Forge.

## Structure

```text
verity/
├── backend/                  # Independent Java 21 / Spring Boot service
├── docs/                     # Architecture and current limitations
├── examples/                 # Fixture policy; no sample records
├── src/                      # Forge resolver/functions, registry, and governance services
├── static/verity/            # React + TypeScript Forge Custom UI
├── manifest.yml              # Forge app modules and frontend resource
└── package.json              # Root scripts and Forge backend dependencies
```

## Prerequisites

- Node.js 24 (Forge runtime is configured as `nodejs24.x`)
- Forge CLI, logged in to the Atlassian account that owns the app
- Java 21 and Maven 3.6.3 or newer for the separate backend

## Run the dashboard locally

From this directory, install the frontend dependencies once and start Vite:

```powershell
$toolRoot = (Resolve-Path '..\..\work\toolchains').Path
$node = Join-Path $toolRoot 'node24\node.exe'
$npmCli = Join-Path $toolRoot 'node24\node_modules\npm\bin\npm-cli.js'
& $node $npmCli --prefix static/verity install
& $node $npmCli --prefix static/verity run start
```

Open `http://127.0.0.1:3000`. This is a local UI preview. The Model registry requires the Forge-hosted app to invoke its resolver and storage; the local preview does not read Jira or Confluence.

Build the Custom UI bundle with `npm run build`. The output is `static/verity/build`, matching `manifest.yml`.

## Run the Spring Boot starter

For this workspace’s side-by-side Java/Maven toolchains, run from the repository root in PowerShell:

```powershell
$toolRoot = (Resolve-Path '..\..\work\toolchains').Path
$env:JAVA_HOME = Join-Path $toolRoot 'java21'
$env:PATH = "$(Join-Path $env:JAVA_HOME 'bin');$env:PATH"
& (Join-Path $toolRoot 'maven\bin\mvn.cmd') -s 'backend\maven-settings.local.xml' -f 'backend\pom.xml' spring-boot:run
```

If Java 21 and Maven are already on your `PATH`, you can instead run `mvn spring-boot:run` from `backend/`. The independent service listens on port `8081`; its health resource is `/api/health`. The frontend is not connected to it yet. Forge and Spring Boot require an authenticated service-to-service design before integration; do not put secrets in the browser bundle.

## Forge workflow

The development environment is deployed and installed on an Atlassian demo site. After changing the UI, rebuild and redeploy from this directory:

```powershell
$toolRoot = (Resolve-Path '..\..\work\toolchains').Path
$node = Join-Path $toolRoot 'node24\node.exe'
$npmCli = Join-Path $toolRoot 'node24\node_modules\npm\bin\npm-cli.js'
$env:APPDATA = Join-Path $toolRoot 'forge-state'
$env:PATH = "$(Join-Path $toolRoot 'node24');$(Join-Path $toolRoot 'forge-cli');$env:PATH"
& $node $npmCli run build
$env:ATL_FORGE_ATTRIBUTION_SKILL_NAME = 'forge-app-builder'
& (Join-Path $toolRoot 'forge-cli\forge.cmd') deploy -e development
& (Join-Path $toolRoot 'forge-cli\forge.cmd') install --upgrade --site one-atlas-clhk.atlassian.net --product Jira -e development
```

The new manifest requests Jira issue read/create scopes. Deploy updates the development environment; the install upgrade applies the new scopes to the existing development installation. Rovo must be enabled on the site for the Verity agent to be available. The Forge login and site access must be active in the same terminal.

## Data integrity and current limits

No model records, findings, risks, reviews, actions, users, or activity are seeded. Users manually enter model records and Confluence page links; Verity stores the links but does not read or verify page contents. Raising a concern creates a real Jira Task in a project selected by project key, using the current user's Jira access. Verity stores the Jira key and shows it on the model; resolving a concern in Verity does not transition the Jira issue. Record-completeness rules check for a missing owner, no evidence link, and open Verity concerns. These checks are not a safety, fairness, legal-compliance, or numerical risk assessment. The Rovo agent returns those stored gaps and reads linked Jira issue status when the current user can access it. The Java 21 / Spring Boot risk engine is still separate and unconnected. See [architecture](docs/architecture.md), [limitations](docs/limitations.md), and [fixture policy](examples/README.md).
