# WhatsApp Multdesk Online

SaaS web application for multi-company WhatsApp Business Platform inboxes.

- apps/web: React + TypeScript customer interface.
- apps/api: Cloudflare Worker API and Durable Object entrypoint.
- packages/shared: shared TypeScript contracts.
- database/migrations: D1 schema.
- docs: architecture and deployment instructions.

The existing Electron app at the repository root is preserved and independent.

## Local development
Requirements: Node.js 22+ and npm 10+.

```bash
cd online
npm install
npm run dev:web
```

In another terminal run `npm run dev:api`.

## Current milestone
Foundation only: web shell, Worker health endpoint, Durable Object placeholder and initial D1 schema. Authentication, tenant authorization, Meta onboarding, messaging and billing remain to be implemented.

See docs/cloudflare-setup.md before provisioning or deploying resources. Never commit tokens, secrets, database IDs or production credentials.
