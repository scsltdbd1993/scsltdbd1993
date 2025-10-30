# Acceptance checklist

1. **SPA navigation** – Start frontend, verify navigation updates primary pane without full reload.
2. **Template ingestion** – Upload `postman-sample.json`, confirm dedupe summary and parameterization in UI.
3. **Template execution** – Run stored template with `{{auto}}` substitution; observe progress events in audit panel.
4. **Role update** – Visit Roles screen, trigger "Ensure employee base role" and verify success audit event.
5. **Trunk enablement** – Call POST `/api/v1/sites/trunks/{id}/enable` via API client; confirm audit log.
6. **Org signup** – Use Org settings view to ensure signup enabled, confirm secure link stored.
7. **Credential rotation** – Rotate a client secret and verify metadata updated without secret exposure.
8. **LLM repair** – Force 4xx error during template run; UI surfaces repair suggestion for retry.
9. **Tests** – Run `npm test` to validate unit/integration coverage for ingestion and UI shell.
