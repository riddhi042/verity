# Verity architecture

## Initial structure

- `static/verity`: Forge Custom UI frontend, built by Vite and authored in React + TypeScript.
- `src`: Forge resolver/functions boundary and model-registry service. Atlassian authentication, scopes, and Jira/Confluence calls belong here.
- `backend`: independent Java 21 / Spring Boot service for future deterministic risk analysis and report generation.

Spring Boot does not execute inside Forge. The Forge function layer will be the trusted integration boundary: it retrieves only authorized Atlassian evidence and, when the backend is introduced, sends a minimized, validated request to an authenticated service endpoint. Browser code must never contain Atlassian credentials or backend secrets. A production connection will need an explicit hosting target, service authentication, egress configuration, and data-retention decisions.

The Model registry stores user-entered model records in Forge KVS, scoped to the app installation. Separate KVS prefixes store manually attached Confluence page links and Verity concern records. The Evidence & actions page can create a Jira Task through `api.asUser()` and then store the returned issue key against its model. The current user must have create and browse permissions in the selected Jira project. The link is persisted by Verity; resolving a concern in Verity does not close or transition its Jira issue.

The rules service derives record gaps only: missing model owner, no attached Confluence link, and open concerns. The Rovo `rovo:agent` module calls one read-only `action` that returns those facts and requests current Jira status for linked issue keys with the invoking user's identity. It does not read Confluence page contents, access pages automatically, infer compliance, or calculate a safety score. The Rovo agent runs within the app installation's product context and Rovo must be enabled on the Atlassian site.

## Dependency direction

`Custom UI -> Forge bridge -> Forge resolver -> Forge KVS` for model, evidence-link, and concern records. Jira issue creation and Rovo issue-status reads flow through the Forge resolver to Jira REST API under the current user's permissions.

Future risk analysis will use a separate path: `Forge resolver -> authenticated Spring Boot API`.

Keep risk-domain request and response types independent of Forge SDK types so the risk engine can be implemented and run locally without coupling it to Atlassian APIs. Forge functions should map Atlassian evidence into those domain types.

## Current service contract

The backend currently exposes only `GET /api/health` on local port `8081`. It is not yet connected to Forge and is not a risk-analysis API. The dashboard runs locally at port `3000`; Forge resolver storage and Jira REST access are available only in the Forge-hosted app.
