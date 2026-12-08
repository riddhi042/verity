# Current limitations

- No model records, findings, scores, reviews, actions, or activity are seeded in the app or repository.
- The dashboard's unavailable values mean that no calculation or source data exists; they do not mean zero risk.
- Model records and attached Confluence page URLs are user-entered. Verity stores links but does not fetch or verify Confluence page contents.
- Raising a concern creates a Jira Task and stores its key. Verity currently does not mirror Jira issue transitions; “Resolve in Verity” only updates Verity's concern status.
- Deterministic checks report only missing owner, missing evidence link, and open concerns. They are not a risk score, safety assessment, fairness audit, or legal-compliance determination.
- The Rovo agent returns stored record gaps and reads Jira issue summaries/status under the invoking user's Jira permissions. The user may not see restricted issue details. The app agent is limited to the Atlassian product/site context where it is installed.
- Users must deploy and upgrade the development installation to grant the new Jira scopes before Jira actions work. Rovo must also be enabled on the site.
- The Spring Boot service remains separate, with only a health endpoint. It is not deployed or connected to Forge. A future risk engine still needs a domain contract, secure hosting, service authentication, and Forge egress configuration.
- The Forge full-page module is a Preview capability. Confirm its current status and suitability before production use.
