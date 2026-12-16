# INVAILIX — INDEPENDENT AUDIT OF CORRECTIVE COMMIT (PR #1)

**Audit Authority:** Independent QA & Security Auditor  
**Audit Operating Mode:** STRICT READ-ONLY AUDIT  
**Audit Target:** GitHub Pull Request #1  
**Audited Commit:** [`dc8c4675ad5e3e6c0f1036615e52552a22d325c1`](https://github.com/AbdAlnaserTech/SHARRAFNA/commit/dc8c4675ad5e3e6c0f1036615e52552a22d325c1)  
**Branch:** `release/invailix-tested` (Target: `main`)  
**Audit Timestamp:** 2026-11-10T15:15:00+03:00  
**Final PR #1 Recommendation:** **`BLOCKED — DO NOT MERGE TO MAIN`**

---

## 1. VERIFIED FIXES IN COMMIT `dc8c467`

1. **Per-Event Model Reconciliation:**
   - In [`packages/shared/src/plans.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/shared/src/plans.ts#L95-L200), `MAX_EVENTS` was corrected from inflated multi-event values (3, 5, 20, 50) to strictly `1` across all public PER_EVENT plans (`B2C_PRO`, `B2C_LUXURY`, `B2B_STARTER`, `B2B_BUSINESS`, `B2B_PRO`).
2. **Public Health Check Data Redaction:**
   - In [`apps/web/src/app/api/health/route.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/app/api/health/route.ts#L18-L24), unauthenticated public GET requests return strictly `{ "status": "ok" }` (HTTP 200) or `{ "status": "unhealthy" }` (HTTP 503). Internal fields (`databaseName`, `databaseError`, `uptimeSeconds`, `version`, `platform`) are withheld.
   - In [`apps/web/src/app/api/health/ready/route.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/app/api/health/ready/route.ts#L125-L132), unauthenticated public requests return strictly `{ "status": "ready" }` (HTTP 200) or `{ "status": "not_ready" }` (HTTP 503). Detailed infrastructure checks, provider matrix, and environment validation errors are redacted.
3. **Removal of Static Test Credentials from Main Runner Scripts:**
   - Purged plaintext password `invailix_safe_test_pass_2026` and static run token `AUTH_P21_2_20261107_CONFIRMED` from tracked files:
     * [`scripts/setup_disposable_fresh_db.mjs`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/scripts/setup_disposable_fresh_db.mjs#L15-L35)
     * [`scripts/start_disposable_server.mjs`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/scripts/start_disposable_server.mjs#L4-L20)
     * [`scripts/run_isolated_test.mjs`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/scripts/run_isolated_test.mjs#L6-L20)
     * [`scripts/inspect_disposable_state.mjs`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/scripts/inspect_disposable_state.mjs#L3-L10)
   - These scripts now fail closed if external environment variables (`DATABASE_URL`, `ADMIN_DB_URL`, `TEST_ROLE_PASSWORD`, `OWNER_DISPOSABLE_RUN_TOKEN`) are not explicitly provided.
4. **Honest Provider Classification in Health Ready Endpoint:**
   - In [`apps/web/src/app/api/health/ready/route.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/app/api/health/ready/route.ts#L43-L70), external providers with supplied API keys are classified as `CONFIGURED`, rather than falsely claiming `STAGING_VERIFIED` or `PRODUCTION_VERIFIED`.
5. **New Regression Tests:**
   - Added [`tests/unit/phase21-health-security-and-plans-reconciliation.test.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/tests/unit/phase21-health-security-and-plans-reconciliation.test.ts) with 7 passing assertions covering plan invariants and health endpoint redaction.

---

## 2. REMAINING DEFECTS REGISTER (P0 & P1)

### Priority 0 (Release Blockers)

#### DEFECT-P0-01: Deployed Preview Staging Database Disconnected (HTTP 503)
- **Status:** **ACTIVE CRITICAL DEFECT**
- **Evidence:** Safe read-only request to the deployed staging preview (`https://sharrifna-staging.vercel.app/api/health/ready`) returned **HTTP 503 Service Unavailable**:
  ```json
  {
    "status": "not_ready",
    "environment": "staging",
    "infrastructure": {
      "database": "disconnected",
      "databaseError": "PrismaClientInitializationError: Invalid `prisma.$queryRaw()` invocation: Error querying the database: FATAL: (ENOTFOUND) tenant/user postgres.gaefgwegzsoatrazulpq not found [diag: proto=postgresql, len=140, pooler=true]"
    }
  }
  ```
- **Root Cause & Forensic Finding on Supabase Connection:**
  - In commit `dc8c467`, the developer added a tenant qualification regex in [`packages/database/src/index.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/index.ts#L58-L75):
    `if (!user.includes(".")) { ... }`
  - **This code did not fix the problem** because the user was **already tenant-qualified**: `postgres.gaefgwegzsoatrazulpq`!
  - In [`packages/database/src/index.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/index.ts#L46), `cleanDatabaseUrl` hardcodes the Supabase pooler region fallback to:
    `const region = process.env.SUPABASE_REGION || "eu-west-1";`
    `aws-0-${region}.pooler.supabase.com:6543`
  - If project `gaefgwegzsoatrazulpq` was provisioned in any other AWS region (e.g. `me-central-1` / Riyadh, `eu-central-1`, or `us-east-1`), the `eu-west-1` pooler returns `(ENOTFOUND) tenant/user ... not found`.
  - Alternatively, the Supabase project is **paused** (free tier inactivity), has been deleted/recreated, or the Vercel connection string contains a typo. Adding tenant qualification in code did not resolve the infrastructure mismatch.

#### DEFECT-P0-02: Breaking Regression in E2E Acceptance Suite (`verify_real_http_e2e_journeys.mjs`)
- **Status:** **ACTIVE REGRESSION DEFECT**
- **File Reference:** [`scripts/verify_real_http_e2e_journeys.mjs`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/scripts/verify_real_http_e2e_journeys.mjs#L93-L98)
- **Forensic Evidence:**
  Lines 93–98 of `verify_real_http_e2e_journeys.mjs` execute an unauthenticated GET to `/api/health` and assert:
  ```js
  const healthRes = await fetch(`${BASE_URL}/api/health`);
  assert("Health endpoint returns HTTP 200", healthRes.status === 200);
  const healthJson = await healthRes.json();
  assert("Health status is healthy", healthJson.status === "healthy"); // FAILS: returns "ok"
  assert("Health reports database connected", healthJson.database === "connected"); // FAILS: undefined
  assert("Platform is INVAILIX", healthJson.platform === "INVAILIX"); // FAILS: undefined
  ```
  Because commit `dc8c467` redacted these fields for unauthenticated callers, Step 1 of the platform's primary E2E journey script **immediately crashes with assertion failure**. The developer updated `scripts/lib/db_safety_guard.mjs`, but neglected to update the journey runner itself. This proves the full HTTP acceptance suite was **not rerun** after the commit.

#### DEFECT-P0-03: Credentials Committed to Git History Require Active Rotation
- **Status:** **ACTIVE SECURITY DEFECT**
- **Forensic Evidence:**
  Commit [`8df3084e927c0ea60e81442cacfaf62f3eb83132`](https://github.com/AbdAlnaserTech/SHARRAFNA/commit/8df3084e927c0ea60e81442cacfaf62f3eb83132) committed:
  - `invailix_safe_test_pass_2026` (PostgreSQL test role password)
  - `AUTH_P21_2_20261107_CONFIRMED` (Disposable run authorization token)
  - `postgresql://postgres:postgres@localhost:5432/postgres` (Local superuser URI)
- **Critical Architectural Invariant:**
  Squashing and merging PR #1 into `main` **does NOT erase commits from Git history**. Anyone cloning the repository or fetching pull request refs (`refs/pull/1/head`) can inspect commit `8df3084`. These credentials must be actively rotated across all environments.

---

### Priority 1 (Security & Operational Gaps)

#### DEFECT-P1-01: Insecure Re-Use of `AUTH_SECRET` as Bearer Token in `isAuthorizedHealthOperator`
- **File Reference:** [`packages/auth/src/index.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/auth/src/index.ts#L175-L195)
- **Vulnerability:**
  `isAuthorizedHealthOperator` permits incoming HTTP requests with `Authorization: Bearer ${process.env.AUTH_SECRET}`.
- **Risk Analysis:**
  `AUTH_SECRET` is the primary cryptographic root key used to sign session cookies and HMAC tokens. Passing `AUTH_SECRET` in HTTP headers across networks exposes it to reverse proxy logs (Vercel, Cloudflare), APM telemetry, and uptime monitor configs. If leaked, an attacker can forge administrative session cookies (`sharrifna_session`) and compromise the platform.
- **Remediation:**
  Remove `AUTH_SECRET` from health authorization. Require a dedicated, purpose-limited token: `INTERNAL_HEALTH_TOKEN`.

#### DEFECT-P1-02: Provider Dashboard (`/admin/providers`) Remains a Static Mockup
- **File Reference:** [`apps/web/src/app/admin/providers/page.tsx`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/app/admin/providers/page.tsx#L20-L165)
- **Finding:**
  The dashboard initializes from a static array (`INITIAL_PROVIDERS`) with **zero `fetch()` or `useEffect()` calls**. The "Test Connection" button executes a fake 600ms `setTimeout()`. Although default status values were changed from `"ACTIVE"` to `"NOT_CONFIGURED"`, the UI still does not display live runtime environment configurations or circuit breaker states.

#### DEFECT-P1-03: Hardcoded Credentials Retained in `scripts/audit_database_counts.mjs`
- **File Reference:** [`scripts/audit_database_counts.mjs`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/scripts/audit_database_counts.mjs#L4)
- **Finding:**
  Line 4 retains a hardcoded connection string:  
  `const url = "postgresql://postgres:postgres@localhost:5432/${dbName}?schema=public";`

#### DEFECT-P1-04: Uncapped WhatsApp Messaging Liability Awaiting Owner Approval
- **File Reference:** [`packages/shared/src/plans.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/shared/src/plans.ts#L100-L225)
- **Commercial Risk:**
  `WHATSAPP_MESSAGING: true` is enabled across 7 out of 8 plans without a per-event message quota or billing meter. At 1,500 to 3,000 attendees, invitation and reminder messaging costs $150–$450 (SAR 560–SAR 1,680) in Meta API conversation fees. Offering this on an 899 SAR consumer package or 499 SAR starter package creates direct per-event loss liability.

---

## 3. STAGING READINESS & REGRESSION EVIDENCE

| Verification Gate | Result | Details |
| :--- | :---: | :--- |
| **New Unit Tests** | **PASS (7/7)** | `tests/unit/phase21-health-security-and-plans-reconciliation.test.ts` passed in 7.06s. |
| **TypeScript Typecheck** | **PASS (0 errors)** | `npm run typecheck --workspaces` exited with code 0 across all 5 workspace packages. |
| **Next.js Production Build** | **PASS (50 routes)** | `next build` compiled 50 static pages + 78 API endpoints in 13.9s. |
| **Full Regression Suite** | **NOT RERUN** | Full 751-test suite was not executed post-commit; requires local PostgreSQL forwarder to avoid DB timeout skips. |
| **HTTP Acceptance Suite** | **BROKEN** | `scripts/verify_real_http_e2e_journeys.mjs` crashes on Step 1 due to redacted public `/api/health` output. |
| **Edge CDP Browser Journeys** | **NOT RERUN** | 11 browser journeys (J01–J11) were not executed against the corrective commit. |
| **Live Staging Database** | **FAIL (HTTP 503)** | `https://sharrifna-staging.vercel.app/api/health/ready` reports disconnected database with Supabase pooler tenant error. |

---

## 4. MINIMUM CORRECTIVE ACTIONS (WORK ORDER)

1. **Fix Supabase Staging Connection (P0):**
   - In Vercel Project Settings for Staging:
     * Check the AWS region of Supabase project `gaefgwegzsoatrazulpq` in the Supabase Dashboard. If not `eu-west-1`, set `SUPABASE_REGION` in Vercel to match (e.g. `me-central-1`).
     * Ensure the project is **not paused** in Supabase.
     * Verify `DATABASE_URL` uses the pooler URI with properly URL-encoded password on port 6543 (`?pgbouncer=true`).
2. **Fix E2E Journey Runner Health Assertion (P0):**
   - In [`scripts/verify_real_http_e2e_journeys.mjs`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/scripts/verify_real_http_e2e_journeys.mjs#L93), pass `Authorization: Bearer ${process.env.INTERNAL_HEALTH_TOKEN}` or update Step 1 assertions to match the redacted public response:
     `assert("Health returns 200 ok", healthJson.status === "ok");`
3. **Isolate Health Operator Authorization (P1):**
   - In [`packages/auth/src/index.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/auth/src/index.ts#L180-L195), remove `process.env.AUTH_SECRET` from the Bearer token check. Rely solely on `process.env.INTERNAL_HEALTH_TOKEN` and platform admin session cookies.
4. **Purge Residual Hardcoded URI (P1):**
   - Update [`scripts/audit_database_counts.mjs`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/scripts/audit_database_counts.mjs#L4) to read `process.env.DATABASE_URL` instead of a hardcoded postgres superuser string.
5. **Rotate Exposed Credentials (P0):**
   - Rotate the password for the `invailix_tester` role and drop any test roles created with `invailix_safe_test_pass_2026`.
6. **Obtain Owner Commercial Sign-Off (P1):**
   - Clarify whether WhatsApp messaging on paid tiers is metered/addon-based or whether clients bring their own Meta Cloud credentials.

---

## 5. FINAL RECOMMENDATION

# **`STATUS: BLOCKED — DO NOT MERGE PR #1`**

Commit `dc8c4675ad5e3e6c0f1036615e52552a22d325c1` made meaningful progress on per-event entitlement reconciliation and public health endpoint redaction. However, **the live staging database preview remains completely offline (HTTP 503)**, the developer's Supabase regex fix failed to address the actual pooler region/tenant issue, the E2E HTTP journey suite was broken by un-updated assertions, and `AUTH_SECRET` remains dangerously overloaded as a Bearer token.

**PR #1 must not be merged into `main` and staging deployment must not proceed until the Minimum Corrective Actions above are implemented and independently re-verified.**
