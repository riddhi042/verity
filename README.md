# Verity — AI Governance Registry

**Know every AI model your team relies on. Build with context. Ship with confidence.**

Verity is an AI governance registry built on Atlassian Forge. It helps teams maintain an inventory of AI models, document their business purpose and ownership, connect supporting evidence, and turn governance follow-ups into actionable Jira work.

## The Problem

Organizations increasingly rely on AI models across different teams and workflows. However, information about these models can become fragmented.

Teams may struggle to answer basic governance questions:

- Which AI models are being used?
- Who owns each model?
- What is each model being used for?
- Is supporting documentation available?
- Which governance concerns still need attention?

Without a central record, keeping track of AI adoption and governance follow-ups becomes difficult.

## Our Solution

Verity brings AI model information and governance follow-up into the Atlassian ecosystem.

It provides a centralized interface for recording AI models, connecting evidence, viewing governance information, and creating actionable Jira work.

## Features

### 1. AI Model Registry

Maintain a structured inventory of AI models, including:

- Model name
- Provider and version
- Business purpose
- Owner or responsible team
- Deployment information

### 2. Evidence Management

Connect supporting documentation and Confluence pages to model records, making governance evidence easier to locate and review.

### 3. Governance Visibility

The application includes dashboard, registry, impact, and evidence sections to help teams navigate recorded model information and identify areas requiring attention.

Verity focuses on documented information and record completeness rather than claiming to independently certify model safety or regulatory compliance.

### 4. Jira Integration

Verity connects governance follow-up with Jira, allowing teams to turn identified concerns into trackable work.

### 5. Rovo AI Agent

Verity includes a Rovo agent inside the Atlassian environment.

The agent can help users ask questions about governance records and understand how to manage evidence associated with registered models.

It is designed to work with recorded information rather than inventing governance findings.

## Screenshots

### Verity Home

![Verity Home](docs/screenshots/verity-home.png)

The main application interface provides navigation to the dashboard, model registry, impact, and evidence sections.

### AI Model Registry

![Model Registry](docs/screenshots/model-registry.png)

The registry displays recorded model information, including provider, version, business purpose, owner, and deployment status.

### Rovo Agent in Jira

![Rovo Agent](docs/screenshots/rovo-jira-agent.png)

The Rovo agent provides a conversational interface for governance-related questions within Jira.

## Technology Stack

- **Atlassian Forge** — Application platform
- **Jira** — Governance task management and workflow integration
- **Rovo** — Conversational AI agent
- **JavaScript / Node.js** — Application development runtime
- **Forge Resolver** — Backend application logic
- **Forge Storage** — Application data storage, where configured

## Architecture

Verity is implemented as an Atlassian Forge application.

Its main components include:

1. A Forge full-page module that hosts the Verity interface.
2. Backend resolver functionality for application operations.
3. A Rovo agent with a governance-attention action.
4. Jira integration for governance follow-up.

## Installation and Deployment

The application is deployed using the Atlassian Forge CLI.

Prerequisites:
- Node.js 22.x or 24.x
- npm
- Atlassian developer account
- Forge CLI

Deployment:

```bash
npm install
forge login
forge lint
forge deploy -e production
```

For installation, use the distribution installation link provided through the Atlassian Developer Console.

## Project Goals

Verity aims to make AI governance more visible, organized, and actionable.

Instead of treating governance as disconnected documentation, it brings model records, supporting evidence, and team follow-up into one workflow.

**Built for Atlassian Codegeist 2026.**
