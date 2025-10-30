# Security guidelines

- Use dedicated Genesys OAuth clients per environment; rotate secrets via the dashboard which stores encrypted metadata only.
- Configure `ENCRYPTION_KEY` with a 32-byte random base64 string in production; back it with a KMS and rotate quarterly.
- Restrict backend network egress to Genesys and OpenAI endpoints; all other traffic is blocked by firewall rules.
- Deploy backend behind an authenticated proxy and enable JWT-based RBAC (`x-actor` header issued by identity provider).
- Log access to credential operations; export audit logs to SIEM for retention.
- For GPT-5 integration use OpenAI key scoped to required endpoints and store in secrets manager.
- Harden SQLite by replacing with managed Postgres and enabling TLS. Backup encrypted at rest.
- Use HTTPS with HSTS for frontend/backends; secure cookies when embedding tokens.
