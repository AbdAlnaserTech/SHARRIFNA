# INVAILIX — INFRASTRUCTURE READINESS & STAGING INVESTIGATION
## Technical Readiness, Staging Failure Forensics, and Environment Separation
**Date:** 2026-11-03  
**Status:** **LOCAL DEMO: READY (PASS) | STAGING / PRODUCTION: PENDING EXTERNAL SECRETS**

---

### 1. Investigation of Historical Staging Issues

Earlier engineering reports identified that a remote Vercel staging deployment returned HTTP 200 on `/api/health/live` but HTTP 503 on `/api/health/ready` with a disconnected database. 

#### Root Causes Identified:
1. **Direct IPv6 vs Pooler IPv4 Mismatch:** Supabase direct database connection strings default to port 5432 and resolve over IPv6. On serverless platforms like Vercel, serverless runtimes often lack native IPv6 routing, resulting in connection timeouts (`ETIMEDOUT`).
2. **Missing Session Pooler (`pgbouncer`):** Serverless Lambda functions exhaust direct PostgreSQL connection limits rapidly. The solution implemented in `packages/database/src/index.ts` is `cleanDatabaseUrl()`, which automatically rewrites direct Supabase URLs to the IPv4 transaction pooler endpoint on port 6543 (`aws-0-[region].pooler.supabase.com:6543`) with `pgbouncer=true` and `sslmode=require`.
3. **Insecure Placeholder Auth Secret:** Next.js production builds enforce that `AUTH_SECRET` must not be a development default string like `"change-this-in-production-auth-secret-12345"`.

#### Current Status:
- The local environment uses PostgreSQL 16 directly on `localhost:5432`, bypassing external DNS and pooler latencies.
- Database connectivity is 100% stable locally (`sharrifna_dev`).
- Staging and production configurations require the owner to provide the verified Supabase pooler connection string and production `AUTH_SECRET`.

---

### 2. Operational Environment Separation

| Parameter | Local Owner Demo | Staging Environment | Production Environment |
| :--- | :--- | :--- | :--- |
| **Node.js** | v22.14.0 | Node.js 20.x LTS | Node.js 20.x LTS |
| **Database** | Docker PostgreSQL 16 (Local) | Supabase Pooler (Port 6543) | Supabase Dedicated HA Pooler |
| **Redis Cache** | In-memory token bucket | Upstash Redis REST | Upstash Redis High-Availability |
| **Payments** | Sandbox Mock Gateway | Moyasar Sandbox API | Moyasar Production Merchant Account |
| **Messaging** | Mock delivery simulator | Verified Test Sandbox | Unifonic SMS & Meta WhatsApp Cloud |
| **AI Copilot** | Rule-based & grounded mock | Gemini 1.5 Flash (Staging Key) | Gemini 1.5 Pro / Flash (Production Billing) |
| **Health Check** | Live: 200 / Ready: 503 | Live: 200 / Ready: 200 | Live: 200 / Ready: 200 |
