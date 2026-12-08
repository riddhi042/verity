# Verity

Change-aware AI governance workspace for engineering teams. This repository contains the first runnable Forge Custom UI shell and a separate Java 21 Spring Boot service starter. It is an initialization milestone, not the full product.

## Structure

```text
verity/
├── backend/                  # Independent Java 21 / Spring Boot service
├── docs/                     # Architecture and current limitations
├── examples/                 # Synthetic demo scenario
├── src/                      # Forge resolver/functions boundary
├── static/verity/            # React + TypeScript Forge Custom UI
├── manifest.yml              # Forge app modules and frontend resource
└── package.json              # Root scripts and Forge resolver dependency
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

Open `http://127.0.0.1:3000`. This is a local UI preview using sample data. Forge bridge functionality must be tested inside an Atlassian product with a Forge tunnel; direct local preview does not authenticate to Jira or Confluence.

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

After signing in with Forge CLI, `forge lint` validates the manifest. Deploying and installing require an Atlassian developer site and are intentionally not part of local initialization.

## Demo data and product limits

The initial interface contains fictional sample models, metrics, and actions. They are placeholders for a later evidence-backed workflow, not live findings or safety/compliance certifications. See [architecture](docs/architecture.md), [limitations](docs/limitations.md), and [demo scenario](examples/demo_scenario.md).
