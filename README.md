# Verity — AI Governance, Evidence & Accountability

**Verity** is an AI governance application built using Atlassian Forge for Jira, with an integrated Rovo governance agent.

It helps teams maintain AI model records, organise supporting evidence, identify recorded governance gaps, and track follow-up actions through Jira.

## The Problem

As organisations increasingly adopt AI systems, maintaining visibility into model ownership, documentation, supporting evidence, and governance concerns becomes essential.

However, this information can be scattered across teams and documentation, making it difficult to understand what has been recorded, identify missing information, and coordinate follow-up actions.

## The Solution

Verity combines an AI model registry, governance checks, Jira workflows, and a Rovo agent to make governance information easier to access and act upon.

![Verity Home](docs/screenshots/01-home.webp.png)

## Core Capabilities

### 1. AI Model Registry

Maintain a central record of AI models, including their names, providers, versions, purposes, owners, and deployment stages.

![Model Registry](docs/screenshots/04-registry.webp.png)

### 2. Governance Dashboard

Get an overview of registered models and their recorded governance status, including outstanding concerns and areas requiring attention.

![Governance Dashboard](docs/screenshots/03-dashboard.webp.png)

### 3. Governance Attention Checks

Identify recorded governance gaps, including:

- Missing model owners.
- Missing linked Confluence evidence.
- Open governance concerns.

These checks help teams identify incomplete governance records and determine where follow-up may be needed.

![Governance Features](docs/screenshots/02-features.webp.png)

### 4. Evidence & Actions

Connect supporting Confluence documentation to model records and use Jira workflows to track governance follow-up.

![Evidence and Actions](docs/screenshots/06-evidence.webp.png)

### 5. Governance Impact

Make governance information and identified gaps easier for teams to understand and act upon.

![Governance Impact](docs/screenshots/05-impact.webp.png)

### 6. Rovo Governance Agent

The Verity Governance Rovo agent allows users to ask questions about registered models and governance attention.

The agent is designed to:

- Report only facts returned by the governance action.
- Identify missing information and incomplete records.
- Surface recorded governance concerns.
- Avoid inventing findings or making unsupported compliance claims.

![Rovo Governance Agent](docs/screenshots/07-rovo_agent.webp.png)

## How It Works

1. **Register:** Add AI model information to the Verity registry.
2. **Connect Evidence:** Associate relevant Confluence documentation with model records.
3. **Check:** Run governance attention checks to identify recorded gaps.
4. **Follow Up:** Use Jira workflows to track governance actions.
5. **Ask:** Query the available governance information using the Rovo agent.

## Built With

| Technology | Purpose |
|---|---|
| Atlassian Forge | Application platform and deployment |
| Jira | Governance workflows and follow-up |
| Rovo | Conversational governance agent |
| Confluence | Supporting evidence and documentation |
| JavaScript | Application logic and resolvers |

## Scope & Limitations

Verity is a governance visibility and accountability tool.

It identifies gaps in recorded governance information. It does not independently audit AI models or certify that a model is safe, fair, ethical, compliant, or free from risk.

Missing information is treated as unknown rather than proof that a governance activity has not occurred.

Verity does not generate safety, fairness, compliance, or risk scores.

## Try Verity

**[Install Verity on Jira](PASTE_YOUR_ATLASSIAN_INSTALLATION_LINK_HERE)**

Explore the application through its Atlassian installation link.

**Source Code:** [GitHub Repository](https://github.com/riddhi042/verity)

## Running the Project Locally

### Prerequisites

- Node.js 22.x or 24.x.
- An Atlassian account with a Jira development site.
- Atlassian Forge CLI.

### Installation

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

Deploy the application:

```bash
forge deploy
```

Install it on your Jira development site:

```bash
forge install
```

For production deployment:

```bash
forge deploy -e production
```

## Project Status

- [x] Atlassian Forge application configured.
- [x] AI model governance registry.
- [x] Governance attention action.
- [x] Rovo governance agent configured.
- [x] Forge lint checks passed.
- [x] Production deployment completed.

## Codegeist 2026

Verity explores how Atlassian's ecosystem can support more transparent and accountable AI governance by bringing model records, evidence, governance attention, and follow-up workflows together.

**Verity — Make AI governance visible.**
