# Verity

Change-aware AI governance workspace for engineering teams. This repository contains a runnable Forge Custom UI, a first user-entered Model registry workflow, and a separate Java 21 Spring Boot service starter. It is an early development milestone, not the full product.

## Structure

```text
verity/
├── backend/                  # Independent Java 21 / Spring Boot service
├── docs/                     # Architecture and current limitations
├── examples/                 # Fixture policy; no sample records
├── src/                      # Forge resolver/functions and registry service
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
npm --prefix static/verity install
npm run dev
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
npm run build
& (Join-Path $toolRoot 'forge-cli\forge.cmd') deploy -e development
```

## Data integrity and current limits

No models, findings, risks, reviews, actions, users, or activity are seeded. Model records can be entered by a workspace user and are stored per Forge app installation; they are not independently verified. Missing values are shown as unavailable; they must not be interpreted as zero risk. Jira/Confluence retrieval, impact analysis, and risk scoring are not implemented yet. See [architecture](docs/architecture.md), [limitations](docs/limitations.md), and [fixture policy](examples/README.md).
