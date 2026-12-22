# Verity — AI Governance, Evidence & Accountability

**Verity** is an AI governance app built on Atlassian Forge for Jira, with a Rovo agent that helps teams understand the governance status of their registered AI models.

It brings model information, supporting evidence, and recorded governance concerns into one place, helping teams identify missing information and follow up on governance gaps.

## The Problem

As organisations adopt AI systems, keeping track of model ownership, documentation, supporting evidence, and outstanding governance concerns becomes increasingly important.

This information can be scattered across teams and documentation, making it difficult to understand what has been recorded and what still needs attention.

## The Solution

Verity combines an AI model registry, governance checks, Jira workflows, and a Rovo agent to make governance information easier to access and act upon.

![Verity Home](docs/01-home.webp.gng)

## Core Capabilities

### Model Registry

Maintain a central record of AI models, including their names, providers, versions, purposes, owners, and deployment stages.

![Model Registry](docs/04-registry.webp.gng)

### Governance Dashboard

Get an overview of registered models and their recorded governance status, including outstanding concerns and areas requiring attention.

![Governance Dashboard](docs/03-dashboard.webp.gng)

### Governance Attention Checks

Identify recorded governance gaps, including:
- Missing model owners.
- Missing linked Confluence evidence.
- Open governance concerns.

![Governance Features](docs/02-features.webp.gng)

### Evidence & Actions

Connect supporting Confluence documentation to model records and use Jira workflows to track governance follow-up.

![Evidence and Actions](docs/06-evidence.webp.gng)

### Governance Impact

Make governance information and identified gaps easier for teams to understand and act upon.

![Governance Impact](docs/05-impact.webp.gng)

### Rovo Governance Agent

The Verity Governance Rovo agent allows users to ask questions about registered models and governance attention.

It uses information returned by Verity and is instructed to report only available facts, disclose missing or incomplete records, and never invent findings.

## How It Works

1. Register AI models and their relevant information.
2. Connect supporting Confluence evidence.
3. Run governance attention checks.
4. Identify recorded gaps and follow up through Jira.
5. Ask the Rovo agent questions about the available governance information.

## Built With

- **Atlassian Forge** — app platform and deployment.
- **Jira** — governance workflows and follow-up.
- **Rovo** — conversational governance agent.
- **Confluence** — supporting evidence and documentation.
- **JavaScript** — application and resolver implementation.

## Scope & Limitations

Verity is a governance visibility and accountability tool. It identifies gaps in recorded governance information.

It does not independently audit AI models or certify that a model is safe, fair, ethical, compliant, or free from risk. Missing information is treated as unknown rather than proof that a governance activity has not occurred.

Verity does not generate safety, fairness, compliance, or risk scores.

## Running the Project

### Prerequisites

- Node.js 22.x or 24.x.
- An Atlassian account with a Jira development site.
- Atlassian Forge CLI.

### Setup

Clone the repository:

```bash
git clone https://github.com/riddhi042/verity.git
cd verity
```

Install dependencies:

```bash
npm install
```

Log in to Forge:

```bash
forge login
```

Deploy:

```bash
forge deploy
```

Install on your Jira development site:

```bash
forge install
```

For production deployment:

```bash
forge deploy -e production
```

## Project Status

- [x] Forge app configured and deployed.
- [x] Governance attention action implemented.
- [x] Rovo governance agent configured.
- [x] Forge lint checks passed.
- [x] Production deployment completed.

## Codegeist 2026

Verity explores how Atlassian's ecosystem can support more transparent and accountable AI governance by bringing model records, evidence, governance attention, and follow-up workflows together.

**Verity — Make AI governance visible.**
