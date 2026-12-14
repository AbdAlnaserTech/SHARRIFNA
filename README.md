# INVAILIX (إنفايليكس) — AI-Native EventTech & Luxury Digital Invitation Platform

[![Framework: Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![Database: PostgreSQL / Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-2D3748?logo=prisma)](https://www.prisma.io/)
[![Deployment: Vercel](https://img.shields.io/badge/Vercel-Ready-black?logo=vercel)](https://vercel.com/)

منصة متكاملة لإدارة الفعاليات والدعوات الرقمية الفاخرة بالذكاء الاصطناعي (عربي / إنجليزي)، تجمع بين استوديو التخصيص التفاعلي، بوابات الدخول بالباركود (`QR`)، القوالب الكرتونية وتصاميم قدوم المولود بـ ٩ مشاهد، قسم الأعمال **INVAILIX Business Circle**، ومحرك الفيديو السينمائي.

---

## Architecture & Monorepo Structure

```text
SHARRAFNA/
├── apps/
│   └── web/                  # Next.js 15 App Router frontend, Edge Middleware & API v1 routes (@sharrifna/web)
├── packages/
│   ├── auth/                 # RBAC, admin & password cryptographic helpers (@sharrifna/auth)
│   ├── database/             # Prisma ORM schema, migrations, Supabase pooler sanitization & services (@sharrifna/database)
│   ├── shared/               # Curated themes, 9-scene storyboards, Business Circle pricing, AI Credits policy & edge-safe utilities (@sharrifna/shared)
│   └── ui/                   # Reusable accessible React components (@sharrifna/ui)
├── tests/
│   ├── unit/                 # Vitest unit, SSR, policy & security suites
│   └── e2e/                  # Staging/production contract & security suites
├── scripts/                  # Operational diagnostics, preflight checks & demo utilities
├── .env.example              # Safe environment variable template (zero secrets)
├── vercel.json               # Vercel monorepo Next.js build declaration
└── package.json              # npm workspaces root scripts & postinstall Prisma generate
```

---

## Core Capabilities

- **Luxury Interactive Invitations**: 3D envelopes, palace gates, silk ribbons, parchment scrolls, scratch-to-reveal dates, maps, instant RSVP, and bilingual RTL/LTR switching.
- **Anime Kids & Newborn Arrival Suites**:
  - **7 Original Anime Hero Themes** (`ANIME_STORYBOARDS`) × 9 interactive scenes + custom photo upload + Canvas Reel generator (`ANIME_STORY_ART`).
  - **7 Newborn Arrival Themes** (`NEWBORN_STORYBOARDS`: 3 custom nursery illustrations + 4 realistic newborn reception photography templates) under filter category `newborn` («قدوم مولود»).
- **INVAILIX Business Circle (B2B)**:
  - Tiered annual/monthly plans (`Starter` 799/7,990 SAR, `Growth` 1,699/16,990 SAR, `Enterprise` custom from 34,990 SAR).
  - Toggleable **15% VAT** registration & ZATCA-style E-Invoice calculation (`VAT_REGISTERED`).
  - **AI Credits Governance**: service costs, monthly renewal (even for annual plans), atomic technical-failure protection (zero credit deduction on failed generation), zero-cost manual edits, top-up packs (`100 / 350 / 1000`), and admin profitability controls.
- **Enterprise Ticketing & Gate Operations**: Numbered seat maps, transactional seat-to-ticket binding, encrypted QR pass validation (`/events/[id]/gate`), and audit logs.

---

## Prerequisites

- **Node.js** `>= 20.x` (tested on Vercel `24.x`)
- **npm** `>= 10.x` (npm workspaces)
- **PostgreSQL** `15+` (local PostgreSQL on port `5432` or hosted **Supabase PostgreSQL**)
- **Optional for Production**: Upstash Redis (`UPSTASH_REDIS_REST_*`), Gemini / OpenAI / Anthropic API keys, Moyasar / Stripe / HyperPay keys, Resend / Meta WhatsApp / Unifonic keys, S3/R2 bucket credentials.

---

## Local Installation & Quick Start (Clone to Run)

```bash
# 1. Clone repository and enter directory
git clone https://github.com/AbdAlnaserTech/SHARRIFNA.git
cd SHARRAFNA

# 2. Install monorepo dependencies (automatically runs `npm run db:generate` via postinstall)
npm install

# 3. Configure local environment variables
cp .env.example .env.local
# Edit .env.local and set at minimum: DATABASE_URL, DIRECT_URL, AUTH_SECRET
```

Generate a strong `AUTH_SECRET` (minimum 32 characters):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Apply database migrations and launch the app:

```bash
# 4. Generate Prisma client (already executed on npm install) and deploy migrations
npm run db:generate
npx prisma migrate deploy --schema=packages/database/prisma/schema.prisma

# 5. Start Next.js development server
npm run dev
```

Visit **`http://localhost:3000`**.

For a local production build & start:

```bash
npm run typecheck
npm run lint
npm run build --workspace=@sharrifna/web
npm run start --workspace=@sharrifna/web
```

---

## Environment Variables Reference

See [.env.example](./.env.example) for the full template. Never commit `.env`, `.env.local`, `.env.staging*`, or `.demo-credentials.local.json`.

| Variable | Required? | Purpose & Notes |
| --- | --- | --- |
| `DATABASE_URL` | **Required** | PostgreSQL connection URI. On Supabase Serverless use Transaction Pooler port `6543` with `?pgbouncer=true&sslmode=require`. |
| `DIRECT_URL` | **Required** | Direct PostgreSQL URI (port `5432` on Supabase) for `prisma migrate` commands. |
| `AUTH_SECRET` | **Required (Prod)** | HMAC signing secret (`>= 32` chars) for stateless serverless sessions (`sess_*`). |
| `NEXT_PUBLIC_APP_URL` | **Required (Prod)** | Public origin URL (e.g., `https://invailix.vercel.app`). Never `localhost` in production. |
| `APP_ENV`, `NEXT_PUBLIC_ENVIRONMENT`, `NODE_ENV` | Recommended | Set to `production` in production or `staging` on preview/staging environments. |
| `RATE_LIMIT_STORE`, `RATE_LIMIT_NAMESPACE`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | **Recommended (Prod)** | Set `RATE_LIMIT_STORE=REDIS` on Vercel so Edge Middleware enforces rate limits across serverless instances. |
| `AI_PROVIDER`, `GEMINI_API_KEY` | Optional | Set `GEMINI` + key for live AI copywriting/suggestions; falls back cleanly when set to `MOCK`. |
| `PAYMENT_PROVIDER`, `MOYASAR_*` / `STRIPE_*` / `HYPERPAY_*` | Optional | Checkout payment gateway adapter (`MOCK` by default until onboarding). |
| `MESSAGING_PROVIDER`, `RESEND_API_KEY`, `META_WA_*`, `UNIFONIC_*` | Optional | Transactional email, WhatsApp, and SMS dispatch (`MOCK` by default). |
| `STORAGE_PROVIDER`, `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY` | Optional | Durable S3/R2 object storage (`MOCK`/inline fallback when unset; local FS writes are avoided on Vercel). |
| `VAT_REGISTERED`, `VAT_RATE_PERCENT`, `PLATFORM_TAX_ID` | Optional | Default tax mode (`false` / `15`); can also be toggled live via `/admin` platform settings. |
| `SUPER_ADMIN_EMAILS`, `INTERNAL_HEALTH_TOKEN`, `CREDENTIAL_ENCRYPTION_KEY` | Recommended (Prod) | Elevated admin authorization, `/api/health/ready` diagnostics access, and credential encryption. |

---

## Available Scripts & Verification

| Script | Description |
| --- | --- |
| `npm run dev` | Starts Next.js development server (`apps/web`). |
| `npm run typecheck` | Runs `tsc --noEmit` across all workspaces (`web`, `shared`, `database`, `auth`, `ui`). |
| `npm run lint` | Runs ESLint across `apps/web`. |
| `npx vitest run` | Runs all unit & contract tests (note: PostgreSQL integration tests require a reachable Postgres instance matching `.env` or local `localhost:5432`). |
| `npm run build --workspace=@sharrifna/web` | Builds production Next.js bundle (`apps/web/.next`). |
| `npm run dev:doctor` | Validates PostgreSQL schema connectivity and local `/api/health/*` endpoints. |

---

## Deploying to Vercel from GitHub

1. **Import Repository**: Connect `AbdAlnaserTech/SHARRIFNA` in the Vercel Dashboard.
2. **Project Build & Framework Settings**:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `apps/web` *(important: matches `"outputDirectory": ".next"` in `vercel.json`)*
   - **Install Command**: `npm install` (runs workspace install + `postinstall` Prisma generation)
   - **Build Command**: `npm run db:generate && npm run build --workspace=@sharrifna/web`
   - **Output Directory**: `.next`
   - **Node.js Version**: `24.x`
3. **Environment Variables**: Add the required server & public variables above for **Production** (and **Preview** if using PR previews).
4. **Automatic Re-deployments**: Every push to the configured production branch automatically builds & promotes a new production deployment; feature branch commits generate Preview URLs (with `/api/health/live` & `/api/health/ready` health verification).
5. **Vercel & Serverless Notes**:
   - Edge Middleware (`apps/web/src/middleware.ts`) imports Edge-only helpers from `@sharrifna/shared/edge` so zero Node built-ins (`crypto`) enter the Edge bundle.
   - Image uploads (`POST /api/v1/uploads`) automatically avoid `process.cwd()` read-only filesystem (`EROFS`) errors on Vercel by returning validated inline Data URLs unless `STORAGE_LOCAL_DIR` or external S3/R2 storage is attached.
   - Always configure Supabase **Pooler (port `6543`, `?pgbouncer=true&sslmode=require`)** for `DATABASE_URL` and **Direct (`5432`)** for `DIRECT_URL` so serverless Lambdas never exhaust Postgres connections.
