# Backend service

TypeScript Express API that proxies Genesys Cloud calls, orchestrates template execution, encrypts credentials, and surfaces GPT-5 powered normalization and repair utilities.

## Environment variables

Create a `.env` file or export variables before running the service:

| Variable | Description |
| --- | --- |
| `PORT` | HTTP port (default 4000). |
| `GENESYS_CLIENT_ID` | OAuth client id used for service credentials. |
| `GENESYS_CLIENT_SECRET` | OAuth client secret. Stored encrypted at rest. |
| `GENESYS_REGION` | Region domain (e.g., `usw2.pure.cloud`). |
| `GENESYS_API_BASE` | Override Genesys API base (`https://api.<region>.pure.cloud`). |
| `OPENAI_API_KEY` | API key for GPT-5 requests. |
| `ENCRYPTION_KEY` | 32-byte base64 string used for AES-256-GCM encryption. In dev you may set `dev-mode-not-secure`. |
| `JWT_SECRET` | Secret for issuing dashboard session tokens. |
| `ALLOW_DEV_SEED` | When `true`, seeds mock data into sqlite for local exploration. |

## Running

```bash
npm install
npm run dev -w packages/backend
```

The service uses SQLite stored in `.data/ops.db`. In production replace with managed Postgres by swapping the persistence adapter in `src/persistence`.

## Architecture overview

- `src/index.ts` – Express bootstrap, SSE hub, websocket fallbacks.
- `src/config` – Environment parsing & validation.
- `src/lib` – Genesys API client, OpenAI client, encryption utilities.
- `src/services` – Business logic for templates, roles, users, etc.
- `src/routes` – REST controllers invoking services, including audit logging.
- `src/persistence` – Repository layer for audit logs, templates, credentials, signup links.
- `tests` – Vitest unit/integration suites (mock Genesys & OpenAI via MSW).

## Security notes

- Secrets are encrypted with AES-256-GCM using the `ENCRYPTION_KEY` envelope key.
- GPT-5 requests run server side only; the frontend consumes generated artifacts via API responses.
- RBAC ensures only admin JWTs can perform destructive actions.

See root documentation for acceptance checklist and template samples.
