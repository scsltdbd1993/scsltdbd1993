# Genesys Ops Control Center

A production-ready single-page admin dashboard and backend service for orchestrating Genesys Cloud (PureCloud) operations. The project delivers real-time management workflows for users, phones, sites, trunks, templates, and organizational controls while integrating GPT-5 powered normalization, repair, and assistant flows.

## Features

- **Full SPA** built with React, TypeScript, and Tailwind. Virtualized data grids, client-side routing, and responsive layout optimized for mobile-first use.
- **Backend orchestration** service with Genesys REST proxy, encrypted credential store, audit logging, and template runner with SSE streaming.
- **GPT-5 integrations** for template normalization, payload repair, and contextual assistant guidance.
- **Template engine** supporting Postman collection ingestion, deduplication, ID prefetch planning, and `{{auto}}` substitution.
- **Security-first** approach featuring RBAC, Fernet-compatible AES-GCM secret vault, and comprehensive auditing.
- **Testing suite** covering unit, integration, and e2e scenarios with mock Genesys services.

## Monorepo structure

- `packages/backend` – Express + TypeScript API service.
- `packages/frontend` – React SPA served via Vite.
- `packages/shared` – Shared types and utilities used by both runtime targets.
- `devtools/mocks` – Mock datasets, Postman examples, and acceptance checklist.

## Getting started

Install dependencies:

```bash
npm install
```

Provide environment variables (see `packages/backend/README.md`) and launch both services in watch mode:

```bash
npm run dev
```

The backend starts on port 4000 and the frontend on port 5173 by default.

## Testing

```bash
npm test
```

Refer to package-level READMEs for additional commands, deployment guidance, and security practices.
