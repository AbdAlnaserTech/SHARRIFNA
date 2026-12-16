# SHARRIFNA

SHARRIFNA is a bilingual Arabic and English event management platform built as an npm-workspaces monorepo.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL for database-backed development

## Install

```bash
npm ci
```

Copy `.env.example` to `.env` and fill in the required values.

## Verify the project

```bash
npm run db:generate
npm run typecheck
npm run lint
npm test
npm run build
```

## Run locally

```bash
npm run dev
```

The web application runs from `apps/web`.

## Workspace layout

- `apps/web` contains the Next.js application.
- `packages/database` contains Prisma schema and database services.
- `packages/auth` contains authentication and access control.
- `packages/shared` contains shared types and API helpers.
- `packages/ui` contains reusable interface components.

Keep secrets in environment variables. Never commit `.env` files or API keys.
