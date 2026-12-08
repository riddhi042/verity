# Current limitations

- No model records, findings, scores, reviews, actions, or activity are seeded in the app or repository.
- The dashboard's unavailable values mean that no calculation or source data exists; they do not mean zero risk.
- The Forge app is installed in Jira, but it does not request Jira or Confluence scopes and does not retrieve their content.
- The Model registry can create and list user-entered records in Forge storage. These records are self-reported; Verity does not independently verify them. Editing, deletion, import, and source integrations are not implemented yet.
- Evidence storage, deterministic risk checks, AI reasoning, and Jira remediation are not implemented.
- The Spring Boot service is separate, with only a health endpoint. It is not deployed or connected to Forge.
- The Forge full-page module is a Preview capability. Confirm its current status and suitability before production use.
