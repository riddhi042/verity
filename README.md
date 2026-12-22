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

**[Install Verity on Jira]([PASTE_YOUR_ATLASSIAN_INSTALLATION_LINK_HERE](https://developer.atlassian.com/console/install/1c6789b0-633d-4126-98e9-6445e845d1cf?signature=AYABePPfDjFsaR3Gi6u0fFeunh4AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2YKVmKwjG%2BFGpQxjcz6mVgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAzeP9pzST5r7mm%2FRgIBEIA7l1WgmN%2FoOgtV%2BLOYt7aAVippcrcRPO23rYMQddyI3fOLi%2Fv4dQZAaVi0wSVHiytxOzhfcAUDwUMahXYAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH1iZg5t7qtk7ILwF3nZCz2AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMa9RduWvOxY%2BKJEifAgEQgDviaZhYicx2TXfI6%2FY%2FObM9a6QqW4NGK6RzOcU704nXwiIIlWRSwIgcA%2F444iMbDBi4L5%2FXfM3wDfuSbAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbZ8zGERrBG8fAELUwd1s0EAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy0OsxFSI4IL2qEzjUCARCAOwsqHNO81HLAJU9kCCXoTiIWyLj56PybTj5%2FhP9v77nVg2jHtmpAcUsCHDYlCh%2FygKOVUiwdYtMOu4tiAgAAAAAMAAAQAAAAAAAAAAAAAAAAACSL38FueTiROMYFP60B7DH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL8rvQF0ldX5cxkiho%2BzbsE2ImC76eJzTPKYpDytUI7psxBnF6rF21NmlAx98ZLQu6I%2BiGP40t8yWSLPf20p3LhPE0%3D&product=jira))**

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
