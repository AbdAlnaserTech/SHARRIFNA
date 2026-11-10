# INVAILIX (شَرِّفنا) — PHASE 21.2: SAFE DISPOSABLE TEST ENVIRONMENT PREPARATION PLAN

**Platform**: INVAILIX Enterprise Event Operating System  
**Document Code**: `INV-P21.2-SAFE-TEST-PLAN-20261107`  
**Classification**: `NON_DESTRUCTIVE_PLAN_PENDING_OWNER_AUTHORIZATION`  
**Role**: Lead Developer & Application Architect  
**Review Status**: Planning Complete — Strictly Zero Mutations Executed — Awaiting Owner Decision  
**Date**: November 7, 2026  

---

## EXECUTIVE SUMMARY & MANDATE COMPLIANCE

Pursuant to the Owner Directive and Independent QA finding in Phase 21.1 (`PHASE21_1_ACCEPTED_PENDING_OWNER_DECISION`):
- Independent QA confirmed that `sharrifna_test` was cloned via PostgreSQL `TEMPLATE sharrifna_dev` and contains 889 development users, 927 organizations, 118 events, 27 orders, and historical check-in records.
- Consequently, `sharrifna_test` is **strictly NOT authorized** for destructive acceptance testing, data truncation, or test teardowns.
- This document establishes the **safe, non-destructive execution plan** to provision and execute against a **completely empty, fresh, disposable test database** (`sharrifna_disposable_fresh`) using verified migrations and synthetic fixtures only.

### Strict Compliance Confirmation
- **Zero Database Mutations Executed**: Neither `sharrifna_dev`, `sharrifna_test`, nor any other database has been dropped, created, migrated, truncated, seeded, or altered.
- **Zero Acceptance Tests Run**: No mutating HTTP suites or Edge CDP browser journeys were executed.
- **Strict Read-Only Inspection**: All findings in this plan were gathered via non-destructive queries and static source inspection.
- **Zero Cloud Infrastructure Provisioned**: No external servers, VPCs, domain names, or cloud resources were touched.
- **Zero Real Credentials or Services Activated**: No live Moyasar payment processing, Twilio/Unifonic SMS, WhatsApp, Resend email, or paid AI APIs were engaged.
- **Stop-on-Plan Invariant**: Work stops immediately upon delivery of this plan. Execution requires explicit, signed owner authorization.

---

## 1. DATABASE LANDSCAPE TAXONOMY & STRICT DIFFERENTIATION

The INVAILIX platform distinguishes five distinct database tiers. Each tier has a strictly defined lifecycle, access policy, and protection level:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       DATABASE TAXONOMY & ISOLATION                                    │
├─────────────────────────┬──────────────────────┬─────────────┬──────────────┬──────────────────────────┤
│ Database Identifier     │ Environment / Host   │ Size / Data │ Status       │ Permitted Operations     │
├─────────────────────────┼──────────────────────┼─────────────┼──────────────┼──────────────────────────┤
│ 1. sharrifna_dev        │ Local (Port 5432)    │ 18 MB       │ ACTIVE       │ Local development only.   │
│                         │                      │ 925 users   │ PROTECTED    │ NEVER target for E2E.    │
│                         │                      │ 144 events  │              │ Mutation strictly banned.│
├─────────────────────────┼──────────────────────┼─────────────┼──────────────┼──────────────────────────┤
│ 2. sharrifna_test       │ Local (Port 5432)    │ 18 MB       │ FROZEN       │ Cloned test reference.   │
│    (Unsafe Cloned DB)   │                      │ 889 users   │ PROTECTED    │ Contains dev fixtures.   │
│                         │                      │ 118 events  │              │ NEVER drop or mutate.    │
├─────────────────────────┼──────────────────────┼─────────────┼──────────────┼──────────────────────────┤
│ 3. sharrifna_disposable │ Local (Port 5432)    │ 0 MB        │ PROPOSED     │ Pure disposable E2E.     │
│    _fresh (Target DB)   │                      │ 0 users     │ PENDING      │ 100% synthetic data.     │
│                         │                      │ 0 events    │ AUTH         │ Fully drop/recreate safe.│
├─────────────────────────┼──────────────────────┼─────────────┼──────────────┼──────────────────────────┤
│ 4. sharrifna_staging    │ Cloud VPC Private    │ Pending     │ FUTURE       │ Pre-production release.  │
│                         │ (Dedicated Cluster)  │ Provisioning│ STAGING      │ Isolated cloud subnet.   │
│                         │                      │             │ GATE         │ No real money/telephony. │
├─────────────────────────┼──────────────────────┼─────────────┼──────────────┼──────────────────────────┤
│ 5. sharrifna_prod       │ Cloud VPC HA Cluster │ Dedicated   │ FUTURE       │ Live enterprise events.  │
│                         │ (PostgreSQL 16)      │ Production  │ PRODUCTION   │ Real commercial payments.│
└─────────────────────────┴──────────────────────┴─────────────┴──────────────┴──────────────────────────┘
```

### Detailed Invariant Guarantees
1. **`sharrifna_dev` Preservation**: The primary developer database (`925 users`, `954 orgs`, `144 events`) represents months of local event engineering. It is hardcoded into `PROHIBITED_DATABASES` and cannot be targeted under any circumstances.
2. **`sharrifna_test` Preservation**: The cloned database will remain completely untouched. It is NOT to be deleted, truncated, or overwritten. Its current row counts serve as an immutable benchmark to prove zero cross-database pollution after test completion.
3. **`sharrifna_disposable_fresh`**: A pristine, zero-row database created from an empty template (`template0` or default template with 0 user tables), initialized strictly via chronological migration scripts, and populated only with transient synthetic fixtures (`@synthetic.invailix.test`).

---

## 2. CURRENT DATABASE TARGET RESOLUTION ANALYSIS

A comprehensive audit of the application configuration and runtime scripts revealed how each component currently determines its database target:

### A. Next.js Server (`apps/web`)
- **Configuration Source**: Automatically loads root `.env` at process startup.
- **Client Instantiation**: `packages/database/src/index.ts` creates a singleton `PrismaClient()` without inline datasource parameters, defaulting to `process.env.DATABASE_URL`.
- **Current Target**: Points to `postgresql://postgres:postgres@localhost:5432/sharrifna_dev?schema=public`.
- **Runtime Risk**: If the Next.js server is started with standard `npm run dev` or `npm run start` without environment overrides, it connects to `sharrifna_dev`.

### B. Prisma CLI (`npx prisma ...`)
- **Configuration Source**: Reads `packages/database/prisma/schema.prisma`.
- **Datasource Declarations**:
  ```prisma
  datasource db {
    provider  = "postgresql"
    url       = env("DATABASE_URL")
    directUrl = env("DIRECT_URL")
  }
  ```
- **CLI Behavior**: Migration commands (`migrate status`, `migrate deploy`) read `DIRECT_URL`. Runtime queries read `DATABASE_URL`.
- **Current Target**: Both resolve to `sharrifna_dev` from `.env`.

### C. HTTP Acceptance Test Runner (`scripts/verify_real_http_e2e_journeys.mjs`)
- **Direct Database Client**: Instantiates `new PrismaClient()` to verify persistence and clean up test records.
- **HTTP Target**: Dispatches fetch requests to `http://localhost:3000`.
- **Safety Guard**: Calls `verifyLiveDisposableDatabase(prisma)`.
- **The "Split-Brain" Vulnerability**: If an operator runs `verify_real_http_e2e_journeys.mjs` with `DATABASE_URL=...sharrifna_disposable_fresh` while the background Next.js server on port 3000 was started with default `.env` (`sharrifna_dev`), HTTP requests modify `sharrifna_dev` while Prisma assertions inspect `sharrifna_disposable_fresh`!
- **Mandatory Safeguard**: The runner must verify that the running web server's database matches its own direct database connection before executing any tests.

### D. Edge CDP Browser Runner (`scripts/run_real_browser_acceptance_suite.mjs`)
- **Direct Database Client**: Instantiates `new PrismaClient()` for fixture seeding and teardown.
- **Browser Automation**: Launches Microsoft Edge via Chrome DevTools Protocol (CDP port 9244) and drives real UI interactions at `http://localhost:3000`.
- **The "Split-Brain" Vulnerability**: Any browser form submission (signup, event creation, banquet table creation, checkout) executes inside the Next.js server process. If the server targets `sharrifna_dev`, browser tests mutate development data despite the script's local guard!
- **Mandatory Safeguard**: Server-runner database synchronization must be validated via an automated cryptographic handshake.

---

## 3. PROPOSED FRESH DISPOSABLE DATABASE SPECIFICATION

To achieve 100% isolation from development records and eliminate all risk of cross-database mutation:

- **Database Identifier**: `sharrifna_disposable_fresh`
- **PostgreSQL Port**: `5432` (Localhost)
- **Dedicated Application Role**: `invailix_e2e_runner` (or local `postgres` with connection-level database scoping)
- **Connection URL (`DATABASE_URL`)**:  
  `postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public`
- **Direct Migration URL (`DIRECT_URL`)**:  
  `postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public`
- **Initial State**: Completely empty. 0 schemas (except default `public`), 0 user tables, 0 records.
- **Creation Syntax**:
  ```sql
  CREATE DATABASE sharrifna_disposable_fresh;
  ```
  *(Explicitly executed WITHOUT the `TEMPLATE` clause, guaranteeing zero inherited rows).*

---

## 4. DETERMINISTIC MIGRATION INITIALIZATION (WITHOUT TEMPLATE CLONING)

### The Lexicographical Directory Sorting Issue
Independent investigation revealed why running `npx prisma migrate deploy` on a blank database previously failed:
1. The migration directories in `packages/database/prisma/migrations/` are named:
   - `0_init`
   - `10_phase_d_operational_models`
   - `11_phase16_commerce_monetization`
   - `12_sector_profiles_and_categories`
   - `13_numbered_seating_and_venue_maps`
   - `1_phase3_guests_rsvp`
   - `2_phase4_commerce`
   - `3_phase5_admission`
   - `4_phase6_invitation_ai`
   - `...`
2. Standard Prisma CLI reads the directory list and sorts alphabetically (`"10_"` comes before `"1_"`).
3. On a blank database, Prisma attempted to run `10_phase_d_operational_models` (which alters `AIUsageStatus`) before `4_phase6_invitation_ai` (which creates the enum `AIUsageStatus`), causing `type "AIUsageStatus" does not exist`.
4. In `sharrifna_dev`, these migrations were created and applied chronologically over time (`0`, `1`, `2`, ..., `13`).

### The Verified Solution: Natural-Order Sequential Migration Runner
Rather than modifying existing historical directory names (which would invalidate migration checksums in existing databases), we prepare a dedicated, deterministic migration deployer:
`scripts/deploy_migrations_natural_order.mjs`

```javascript
// Chronological Natural Order Sequence:
const MIGRATION_SEQUENCE = [
  "0_init",
  "1_phase3_guests_rsvp",
  "2_phase4_commerce",
  "3_phase5_admission",
  "4_phase6_invitation_ai",
  "5_phase7_messaging",
  "6_phase8_admin_entitlements",
  "7_add_newborn_event_type",
  "8_phase15_ai_wallet_non_negative_balance",
  "9_phase_c_operational_features",
  "10_phase_d_operational_models",
  "11_phase16_commerce_monetization",
  "12_sector_profiles_and_categories",
  "13_numbered_seating_and_venue_maps",
];
```

For each migration in exact chronological order:
1. Read `migration.sql`.
2. Execute SQL statements inside a single transaction against `sharrifna_disposable_fresh`.
3. Record the migration in `_prisma_migrations` with its official SHA-256 checksum and completion timestamp.
4. Post-initialization check: Run `npx prisma migrate status` with the disposable URLs to confirm Prisma reports:  
   `"Database schema is up to date!"`.

---

## 5. PROVENANCE VERIFICATION & SYNTHETIC-ONLY FIXTURES

A database name check alone is insufficient to guarantee that a database does not contain development or production records. We implement a **Six-Tier Safety Verification System**:

```
[ Tier 1: Configuration Pattern Check ]
  └─ Name must match approved disposable regex: /^sharrifna_disposable_fresh$/

[ Tier 2: Explicit Owner Authorization ]
  └─ TARGET_DB_CONFIRMED_DISPOSABLE="true"
  └─ OWNER_DISPOSABLE_RUN_TOKEN="<SUPPLIED_BY_OWNER_AT_RUNTIME>"

[ Tier 3: Live Connection Identity Query ]
  └─ SELECT current_database(); asserts exact equality with 'sharrifna_disposable_fresh'

[ Tier 4: Zero Development Records Provenance Audit ]
  └─ SELECT count(*) FROM users WHERE email NOT LIKE '%@synthetic.invailix.test';
     ASSERT: MUST EQUAL 0. If > 0, FAIL IMMEDIATELY.
  └─ SELECT count(*) FROM users; ASSERT: <= 10 (synthetic fixtures only).
  └─ ASSERT: Zero records containing '@sharrifna.com' or '@hassoun.techno'.

[ Tier 5: Cryptographic Test Provenance Marker ]
  └─ Table '_invailix_test_provenance' containing:
     {
       marker: "SYNTHETIC_TEST_DATABASE_ONLY",
       authorized_by: "PLATFORM_OWNER",
       created_at: <timestamp>,
       run_id: <uuid>
     }

[ Tier 6: Server-Runner Synchronization Handshake ]
  └─ HTTP GET http://localhost:3000/api/health
     Assert response: { status: "ok", database: "sharrifna_disposable_fresh" }
     Guarantees Next.js server and test scripts hit the EXACT SAME database.
```

### Synthetic Test Fixture Specification
All test fixtures injected into `sharrifna_disposable_fresh` are synthetic, deterministic, and identifiable:
- **Test Organization**: `Synthetic Enterprise Events Ltd` (Slug: `synthetic-org-e2e`)
- **Test Admin User**: `e2e_admin@synthetic.invailix.test`
- **Test Organizer**: `organizer_e2e@synthetic.invailix.test`
- **Test Attendee**: `attendee_e2e@synthetic.invailix.test`
- **Test Event (Conference)**: `Global Tech Horizon 2026 (Synthetic E2E)`
- **Test Event (Wedding Banquet)**: `Al-Otaibi & Al-Qahtani Royal Banquet (Synthetic E2E)`
- **Ticket Tiers**: Standard Synthetic (`SAR 150`), VIP Tier (`SAR 450`)

---

## 6. PRESERVATION OF SECURITY DEFENSES & BUSINESS INVARIANTS

All existing platform security controls and Phase 21.1 remediations remain active:
1. **Public Mock Payment Rejection**:
   - `POST /api/v1/webhooks/payments/mock` remains permanently blocked and returns 404 in non-local environments.
   - Commercial webhook allowlist (`moyasar`, `stripe`, `hyperpay`) strictly enforced.
2. **Official Moyasar Contract**:
   - Secret token verification via `secret_token` query parameter or configured webhook secret.
   - Authoritative API verification via `https://api.moyasar.com/v1/payments/{id}`.
3. **Refund Post-Check-In Seat Occupancy Preservation**:
   - Full refund on an un-checked-in seat releases seat to `AVAILABLE`.
   - Full refund on a `CHECKED_IN` seat keeps seat status as `CHECKED_IN`, logs audit event `REFUND_AFTER_CHECKIN_OCCUPIED_SEAT_HELD`, revokes admission credential, and blocks gate re-entry with `CREDENTIAL_REVOKED`.
4. **Server-Side RBAC & Session Security**:
   - Cryptographic session tokens, timing-safe password hashing, and role checks (`SUPER_ADMIN`, `ORGANIZER`, `GATE_STAFF`, `ATTENDEE`).
5. **Sandbox Separation**:
   - Simulated payments and sandbox tickets clearly marked with `SIMULATED` ledger flags.

---

## 7. EXECUTION PROTOCOL — COMMANDS FOR AUTHORIZED RUN (POST-APPROVAL)

> [!IMPORTANT]
> The following commands are documented for execution **ONLY AFTER EXPLICIT OWNER AUTHORIZATION**.  
> They are strictly **NOT** executed during this planning phase.

### Phase A: Database Creation & Migration (Isolated Subprocess)
```powershell
# 1. Create fresh, blank database without template
node -e "
import { PrismaClient } from '@prisma/client';
const p = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:postgres@localhost:5432/postgres' } } });
await p.\$executeRawUnsafe('CREATE DATABASE sharrifna_disposable_fresh;');
await p.\$disconnect();
console.log('Created blank database: sharrifna_disposable_fresh');
"

# 2. Deploy 14 Prisma migrations in exact chronological sequence
node scripts/deploy_migrations_natural_order.mjs --target=sharrifna_disposable_fresh

# 3. Insert cryptographic test provenance marker
node -e "
import { PrismaClient } from '@prisma/client';
const p = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh' } } });
await p.\$executeRawUnsafe('CREATE TABLE IF NOT EXISTS _invailix_test_provenance (id TEXT PRIMARY KEY, marker TEXT NOT NULL, authorized_by TEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);');
await p.\$executeRawUnsafe('INSERT INTO _invailix_test_provenance (id, marker, authorized_by) VALUES (\'provenance_1\', \'SYNTHETIC_TEST_DATABASE_ONLY\', \'OWNER_PHASE21_2\');');
await p.\$disconnect();
console.log('Inserted test provenance marker.');
"

# 4. Seed minimal synthetic-only fixtures
node scripts/seed_synthetic_test_fixtures.mjs --target=sharrifna_disposable_fresh
```

### Phase B: Launch Synchronized Next.js Application Server
```powershell
# 5. Start Next.js server bound strictly to the fresh disposable database on port 3000
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public"
$env:DIRECT_URL="postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public"
$env:APP_ENV="test"
$env:ALLOW_SANDBOX_CHECKOUT="true"
$env:ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT="true"
$env:TARGET_DB_CONFIRMED_DISPOSABLE="true"
$env:OWNER_DISPOSABLE_RUN_TOKEN="<SUPPLIED_BY_OWNER_AT_RUNTIME>"
npm run dev -- -p 3000
```

### Phase C: Execute Acceptance Test Suites
```powershell
# 6. Verify health handshake to confirm server is bound to sharrifna_disposable_fresh
curl -s http://localhost:3000/api/health

# 7. Execute 72 HTTP API & Persistence assertions against fresh disposable database
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public"
$env:TARGET_DB_CONFIRMED_DISPOSABLE="true"
$env:OWNER_DISPOSABLE_RUN_TOKEN="<SUPPLIED_BY_OWNER_AT_RUNTIME>"
node scripts/verify_real_http_e2e_journeys.mjs

# 8. Execute 11 Edge CDP browser customer journeys
node scripts/run_real_browser_acceptance_suite.mjs
```

### Phase D: Verify Persistence Across Server Restart
```powershell
# 9. Stop Next.js server, restart it, and query order/ticket records
# Confirm data persists across process restart in sharrifna_disposable_fresh
```

---

## 8. CLEANUP, ROLLBACK & CONTINGENCY PROCEDURE

In the event of any test failure, script abort, or upon successful completion of the test run:

### Rollback Protocol
1. **Terminate Application Server**: Kill background Next.js process on port 3000.
2. **Drop Disposable Database**:
   ```sql
   DROP DATABASE IF EXISTS sharrifna_disposable_fresh;
   ```
3. **Reset Process Environment Variables**: Clear `TARGET_DB_CONFIRMED_DISPOSABLE`, `OWNER_DISPOSABLE_RUN_TOKEN`, and revert `DATABASE_URL` / `DIRECT_URL`.
4. **Post-Execution Integrity Verification**: Execute read-only count queries on `sharrifna_dev` and `sharrifna_test` to verify that their record counts are 100% identical to pre-test baseline:
   - `sharrifna_dev`: Exactly 925 users, 954 organizations, 144 events.
   - `sharrifna_test`: Exactly 889 users, 927 organizations, 118 events.
   - Variance: **0 rows added, 0 rows deleted, 0 rows modified**.

---

## 9. INTENDED POST-AUTHORIZATION EVIDENCE ARTIFACTS

Upon authorized execution, the following evidence package will be produced for Independent QA:
1. **Empty-Provenance Audit Log**: Query output proving 0 initial tables and 0 development rows prior to fixture injection.
2. **Migration Execution Log**: Complete stdout of `deploy_migrations_natural_order.mjs` confirming 14 applied migrations and up-to-date Prisma schema status.
3. **HTTP Acceptance Suite Log**: Complete stdout with 72/72 passing assertions and exit code 0.
4. **Browser Acceptance CDP Log**: Complete stdout with 11/11 customer journeys passed and exit code 0.
5. **Fresh Screenshots**: 11 new high-resolution screenshots captured via Microsoft Edge CDP saved to `screenshots/live_acceptance/` and linked as artifacts.
6. **Cross-Database Non-Pollution Verification**: Cryptographic and row-count proof showing zero changes to `sharrifna_dev` and `sharrifna_test`.

---

## 10. OWNER DECISION GATE

> [!CAUTION]
> **LEAD DEVELOPER HOLD**: Execution is paused at this boundary.  
> No database creation, migration, or test execution will proceed without explicit owner approval.

### Owner Sign-Off Options

To proceed, please indicate your decision:

- [ ] **Option A: AUTHORIZE EXECUTION**:  
  *"I authorize the creation of `sharrifna_disposable_fresh`, execution of the natural-order migration sequence, seeding of synthetic fixtures, and execution of the 72 HTTP assertions and 11 Edge CDP browser journeys."*

- [ ] **Option B: REQUEST PLAN REVISION**:  
  Specify any additional constraints or modifications required before execution.

---

**Prepared by**: Lead Developer & Principal Application Architect  
**Classification**: `NON_DESTRUCTIVE_PLAN_PENDING_OWNER_AUTHORIZATION`  
**Date**: November 7, 2026
