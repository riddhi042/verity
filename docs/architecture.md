# Verity architecture

## Initial structure

- `static/verity`: Forge Custom UI frontend, built by Vite and authored in React + TypeScript.
- `src`: Forge resolver/functions boundary and model-registry service. Atlassian authentication, scopes, and Jira/Confluence calls belong here.
- `backend`: independent Java 21 / Spring Boot service for future deterministic risk analysis and report generation.

Spring Boot does not execute inside Forge. The Forge function layer will be the trusted integration boundary: it retrieves only authorized Atlassian evidence and, when the backend is introduced, sends a minimized, validated request to an authenticated service endpoint. Browser code must never contain Atlassian credentials or backend secrets. A production connection will need an explicit hosting target, service authentication, egress configuration, and data-retention decisions.

The Model registry is the first functional slice: workspace users can create and list model records through the Forge bridge and resolver. Records are stored in Forge KVS, which is scoped to the app installation. This feature requests only the `storage:app` scope; it does not read Jira or Confluence content. The Impact analysis and Evidence & actions sections remain empty states.

## Dependency direction

`Custom UI -> Forge bridge -> Forge resolver -> Forge KVS` for model records.

Future risk analysis will use a separate path: `Forge resolver -> authenticated Spring Boot API`.

Keep risk-domain request and response types independent of Forge SDK types so the risk engine can be implemented and run locally without coupling it to Atlassian APIs. Forge functions should map Atlassian evidence into those domain types.

## Current service contract

The backend currently exposes only `GET /api/health` on local port `8081`. It is a connectivity placeholder, not a risk-analysis API. The dashboard runs locally at port `3000`; Forge resolver storage is available only in the Forge-hosted app.
