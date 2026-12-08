# Verity architecture

## Initial structure

- `static/verity`: Forge Custom UI frontend, built by Vite and authored in React + TypeScript.
- `src`: Forge resolver/functions boundary. Atlassian authentication, scopes, and Jira/Confluence calls belong here.
- `backend`: independent Java 21 / Spring Boot service for future deterministic risk analysis and report generation.

Spring Boot does not execute inside Forge. The Forge function layer will be the trusted integration boundary: it retrieves only authorized Atlassian evidence and, when the backend is introduced, sends a minimized, validated request to an authenticated service endpoint. Browser code must never contain Atlassian credentials or backend secrets. A production connection will need an explicit hosting target, service authentication, egress configuration, and data-retention decisions.

The initial dashboard is a UI shell with empty states only. It does not call Jira, Confluence, the Forge resolver, or the Spring service. No Forge scopes are requested yet, and no workspace content is read.

## Dependency direction

`Custom UI -> Forge bridge -> Forge functions -> authenticated Spring Boot API`

Keep risk-domain request and response types independent of Forge SDK types so the risk engine can be implemented and run locally without coupling it to Atlassian APIs. Forge functions should map Atlassian evidence into those domain types.

## Current service contract

The backend currently exposes only `GET /api/health` on local port `8081`. It is a connectivity placeholder, not a risk-analysis API. The dashboard runs locally at port `3000`; connecting either runtime is a later milestone.
