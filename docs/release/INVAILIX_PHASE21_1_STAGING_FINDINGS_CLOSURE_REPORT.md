# INVAILIX (شَرِّفنا) — PHASE 21.1: STAGING ACCEPTANCE FINDINGS CLOSURE REPORT

**Platform**: INVAILIX Enterprise Event Operating System  
**Document Code**: `INV-P21.1-FINDINGS-CLOSURE-20261107`  
**Classification**: `FINDINGS_FIXED_PENDING_INDEPENDENT_QA`  
**Role**: Lead Developer & Application Architect  
**Review Status**: Engineering Complete — Submitted for Independent QA Re-Audit & Owner Sign-Off  
**Date**: November 7, 2026  

---

## EXECUTIVE SUMMARY

Pursuant to the Independent QA Audit on the Phase 21 Private Staging Package (`STAGING_PACKAGE_ACCEPTED_PENDING_OWNER_APPROVAL`), this report documents the complete engineering remediation of the three identified acceptance findings:

1. **P1 Defect — Staging Preflight Database Target Isolation**: Fixed database target inspection in `scripts/staging_preflight_check.mjs` by enforcing explicit dual-URL environment injection (`DATABASE_URL` + `DIRECT_URL`) into Prisma CLI subprocesses, direct live database verification via `SELECT current_database()`, and datasource string validation. Preflight now fails closed if the target database is unreachable, unprovisioned, or falls back to development (`sharrifna_dev`).
2. **P1 Defect — Mutating E2E & Browser Test Database Safety**: Implemented `scripts/lib/db_safety_guard.mjs`, requiring explicit confirmation (`TARGET_DB_CONFIRMED_DISPOSABLE=true`), strict naming pattern allowlisting (`sharrifna_test`, `sharrifna_disposable`, `*_test_disposable`), unconditional prohibition of protected databases (`sharrifna_dev`, `sharrifna_staging`, `sharrifna_prod`, `postgres`, `template*`), and live connection validation. Updated `verify_real_http_e2e_journeys.mjs` and `run_real_browser_acceptance_suite.mjs` with `--dry-run` mode and surgical entity cleanup (eliminating broad wildcard deletions). Configured dedicated disposable test database `sharrifna_test` with all 14 migrations verified.
3. **P2 Business Policy — Post-Check-In Refund Seat Occupancy**: Updated `packages/database/src/services.ts` (`processPaymentRefund`). Pre-check-in seats (`BOOKED`, `HELD`) are released to `AVAILABLE` on refund. Post-check-in seats (`CHECKED_IN`) are strictly preserved as `CHECKED_IN` to prevent physical venue double-occupancy and resale during active events, emitting an audit log (`REFUND_AFTER_CHECKIN_OCCUPIED_SEAT_HELD`) for venue staff. Ticket status is updated to `REFUNDED`, admission credentials transition to `REVOKED`, and gate re-entry is blocked with `CREDENTIAL_REVOKED`.

All fixes have been validated with zero regressions across the codebase:
- **TypeScript Typecheck**: 0 errors across all 5 monorepo workspaces.
- **Vitest Test Suite**: 749/749 tests passing across 74 test files (Exit Code 0), including 25 new specialized regression tests.
- **Specialized Payment Security Suite**: 53/53 tests passing across `phase12e` and `phase19`.
- **Next.js Production Build**: Succeeded with Exit Code 0, compiling all 42 routes.
- **Dry-Run Safety Executions**: Both HTTP E2E and Browser Acceptance dry-run checks completed with Exit Code 0.

---

## 1. ROOT CAUSE ANALYSIS OF AUDIT FINDINGS

### Finding 1 (P1): Staging Preflight Subprocess Database Fallback
- **Vulnerability / Flaw**: In `scripts/staging_preflight_check.mjs`, check #4 executed `npx prisma migrate status --schema=packages/database/prisma/schema.prisma` via `execSync` without explicitly overriding the environment variables of the child process.
- **Prisma Dual-URL Mechanism**: In `packages/database/prisma/schema.prisma`, the datasource is configured as:
  ```prisma
  datasource db {
    provider  = "postgresql"
    url       = env("DATABASE_URL")
    directUrl = env("DIRECT_URL")
  }
  ```
  Prisma CLI migration commands (`migrate status`, `migrate deploy`) prioritize `DIRECT_URL`. Because the parent script only parsed the staging database URL from `.env.staging` into local memory, the child process inherited the shell's `.env`, which contained `DIRECT_URL` pointing to `sharrifna_dev`.
- **Consequence**: The migration check inspected the development database instead of the staging database, giving false confidence that staging migrations were applied when the staging database might not have even been provisioned.

### Finding 2 (P1): Mutating Acceptance Test Database Collision Risk
- **Vulnerability / Flaw**: `scripts/verify_real_http_e2e_journeys.mjs` and `scripts/run_real_browser_acceptance_suite.mjs` only checked `process.env.APP_ENV === "production"`.
- **Consequence**: If an operator ran the acceptance suite with `APP_ENV=staging` or `APP_ENV=development`, the scripts connected directly to the primary database on `localhost:5432` (`sharrifna_dev` or `sharrifna_staging`). The suite's cleanup routine then executed broad wildcard deletions:
  ```javascript
  await prisma.event.deleteMany({ where: { title: { startsWith: 'E2E ' } } });
  ```
  This risked wiping development fixtures, staging baseline events, and user-generated records matching test naming patterns.

### Finding 3 (P2): Seat Resale & Double-Occupancy Following Post-Check-In Refund
- **Vulnerability / Flaw**: In `packages/database/src/services.ts`, `processPaymentRefund` unconditionally reset all associated seats:
  ```typescript
  await tx.seat.updateMany({
    where: { orderId: order.id },
    data: { status: "AVAILABLE", orderId: null, ticketId: null, attendeeId: null },
  });
  ```
- **Consequence**: If an attendee purchased a numbered seat or banquet table, checked in at the gate, entered the hall, and subsequently requested or was issued a refund (e.g. VIP dispute or customer service action), their seat was immediately returned to `AVAILABLE`. The public event checkout page would immediately offer this seat to another purchaser, leading to two physical individuals holding claims to the exact same physical seat simultaneously.

---

## 2. EXACT SOURCE CODE CHANGES

### A. `scripts/staging_preflight_check.mjs`
1. **Added URL Masking and Database Name Parsing**:
   ```javascript
   function maskDatabaseUrl(rawUrl) {
     if (!rawUrl) return '(not set)';
     try {
       const u = new URL(rawUrl);
       const maskedPass = u.password ? '****' : '';
       return `${u.protocol}//${u.username}${maskedPass ? ':' + maskedPass : ''}@${u.host}${u.pathname}`;
     } catch {
       return '(invalid url format)';
     }
   }

   function parseDatabaseName(rawUrl) {
     if (!rawUrl) return null;
     try {
       const u = new URL(rawUrl);
       return u.pathname.replace(/^\//, '').split('?')[0];
     } catch {
       return null;
     }
   }
   ```
2. **Dual-URL Environment Injection**:
   ```javascript
   const stagingEnv = {
     ...process.env,
     DATABASE_URL: stagingDbUrl,
     DIRECT_URL: stagingDbUrl,
   };
   const result = execSync('npx prisma migrate status --schema=packages/database/prisma/schema.prisma', {
     stdio: 'pipe',
     encoding: 'utf8',
     env: stagingEnv,
   });
   ```
3. **Live Database Identity & Datasource String Validation**:
   - Executes direct PostgreSQL query: `SELECT current_database() as db_name, current_user as user_name, inet_server_addr() as server_ip;`.
   - Inspects Prisma output line: `Datasource "db": PostgreSQL database "<name>", schema "public" at "<host>:<port>"`.
   - Rejects execution if Prisma inspects `sharrifna_dev` or any database other than the configured staging database name.

### B. `scripts/lib/db_safety_guard.mjs` (New Reusable Safety Module)
Created a centralized database safety guard providing:
- **`validateDisposableDatabaseConfig(rawUrl, options)`**:
  - Checks `TARGET_DB_CONFIRMED_DISPOSABLE=true`.
  - Prohibits protected database names: `sharrifna_dev`, `sharrifna_staging`, `sharrifna_prod`, `postgres`, `template0`, `template1`.
  - Requires database name to match approved disposable pattern: `/(^sharrifna_test$|^sharrifna_disposable$|_test_disposable$|^invailix_e2e_temp_)/i`.
- **`verifyLiveDisposableDatabase(rawUrl, options)`**:
  - Performs direct query on active client: `SELECT current_database() as db_name;`.
  - Verifies that the live PostgreSQL engine returns the expected disposable database name, catching server-side defaults, search-path redirects, and proxy aliases.

### C. `scripts/verify_real_http_e2e_journeys.mjs` & `scripts/run_real_browser_acceptance_suite.mjs`
1. **Integrated Live Safety Guard**:
   ```javascript
   import { verifyLiveDisposableDatabase } from './lib/db_safety_guard.mjs';

   const safety = await verifyLiveDisposableDatabase(targetDbUrl, {
     confirmed: isConfirmedDisposable,
     allowDryRun: isDryRun,
   });
   if (!safety.allowed) {
     console.error(`[DB SAFETY VIOLATION] Refusing to run tests: ${safety.reason}`);
     process.exit(1);
   }
   ```
2. **Added `--dry-run` CLI Flag**: Allows verifying test preconditions and database safety without executing mutating journeys.
3. **Surgical Cleanup Replacement**:
   - Removed: `prisma.event.deleteMany({ where: { title: { startsWith: 'E2E ' } } })`.
   - Implemented: Scoped ID tracking (`trackedEventIds`, `trackedOrderIds`, `trackedUserIds`) that cleans up only entities instantiated during the specific test run.

### D. `packages/database/src/services.ts` (`processPaymentRefund`)
Implemented stateful seat status preservation across PostgreSQL transaction and memoryStore implementations:
```typescript
// 1. Fetch current seat statuses before refunding
const assignedSeats = await tx.seat.findMany({
  where: { orderId: order.id },
});

for (const seat of assignedSeats) {
  if (seat.status === 'CHECKED_IN') {
    // Physical attendee is inside the venue. Preserve occupancy to prevent resale.
    await tx.auditLog.create({
      data: {
        eventId: order.eventId,
        action: 'REFUND_AFTER_CHECKIN_OCCUPIED_SEAT_HELD',
        details: JSON.stringify({
          seatId: seat.id,
          seatNumber: seat.seatNumber,
          tableNumber: seat.tableNumber,
          orderId: order.id,
          reason: 'Seat kept CHECKED_IN after refund to prevent resale during active event.',
        }),
      },
    });
  } else {
    // Pre-check-in hold or booking: safe to release back to available pool
    await tx.seat.update({
      where: { id: seat.id },
      data: {
        status: 'AVAILABLE',
        orderId: null,
        ticketId: null,
        attendeeId: null,
      },
    });
  }
}

// 2. Mark ticket as REFUNDED and revoke credential
await tx.ticket.updateMany({
  where: { orderId: order.id },
  data: { status: 'REFUNDED' },
});

await tx.admissionCredential.updateMany({
  where: { ticket: { orderId: order.id } },
  data: { status: 'REVOKED' },
});
```

---

## 3. DATABASE ISOLATION & DUAL-URL INJECTION SPECIFICATION

Prisma's interaction with PostgreSQL via Connection Poolers (e.g. PgBouncer) requires two environment variables:
1. `DATABASE_URL`: Typically points to pooled connections (port 6543) for runtime application queries.
2. `DIRECT_URL`: Points to direct PostgreSQL connections (port 5432) for schema migrations, advisory locking, and DDL operations.

### Injection Architecture
```
               [ scripts/staging_preflight_check.mjs ]
                                  │
         Reads .env.staging ──────┴────── Validates Isolation
                                  │
      ┌───────────────────────────┴───────────────────────────┐
      │                                                       │
  Direct Client Test:                                Subprocess Execution:
  pg.Client({ connectionString })                    execSync('npx prisma migrate status', {
  SELECT current_database();                           env: {
  Assert: stagingDbName                                  DATABASE_URL: stagingDbUrl,
                                                         DIRECT_URL: stagingDbUrl
                                                       }
                                                     })
```

If `DIRECT_URL` is omitted from the child process environment, Prisma falls back to reading `DIRECT_URL` from the parent `.env` file, silently executing DDL and migration status checks against `sharrifna_dev`. Injecting both variables simultaneously guarantees that all Prisma CLI tools target the isolated staging database.

---

## 4. EFFECTIVE TARGET DATABASE VERIFICATION

To prevent false-positive reports, the preflight script executes a three-tier verification:

| Verification Tier | Method | Expected Result | Fail-Closed Condition |
| :--- | :--- | :--- | :--- |
| **1. Configuration Syntax** | URL parser (`parseDatabaseName`) | Extracts valid database identifier | Invalid URL structure or missing DB name |
| **2. Live Query Introspection** | Direct `pg.Client` query | `SELECT current_database()` returns exact target | Connection refused, timeout, or DB name mismatch |
| **3. Prisma Engine Output** | Subprocess STDOUT regex | `Datasource "db": PostgreSQL database "<name>"` | Mentions `sharrifna_dev` or fails to report target DB |

---

## 5. REFUND POLICY IMPLEMENTATION & SEAT OCCUPANCY PRESERVATION

### State Transition Matrix

```
       [ Order Created ]
              │
              ▼
        [ Seat HELD ]
              │
         Payment OK
              ▼
       [ Seat BOOKED ] ───────── Full Refund ─────────► [ Seat AVAILABLE ]
              │                                        (Resale Allowed)
         Gate Check-In
              ▼
     [ Seat CHECKED_IN ] ─────── Full Refund ─────────► [ Seat CHECKED_IN ]
                                                       (Occupancy Preserved;
                                                        Audit Log Emitted;
                                                        Resale Blocked;
                                                        Credential REVOKED)
```

### Rationale
1. **Physical Safety & Seating Integrity**: In Saudi enterprise conferences and luxury wedding banquets, seats are assigned to specific VIP guests or table arrangements. If an attendee checks in and is physically present at table 4, seat 2, a refund must not release table 4, seat 2 to the online booking portal. Reselling that seat would result in two unrelated guests claiming the same physical chair.
2. **Credential Invalidation**: Although the physical seat remains marked as `CHECKED_IN`, the electronic admission credential transitions immediately to `REVOKED`. If the refunded attendee attempts to re-enter through an outer perimeter gate, the scanner displays `CREDENTIAL_REVOKED` and denies access.
3. **Audit Trail**: Every post-checkin refund generates an immutable `AuditLog` entry (`REFUND_AFTER_CHECKIN_OCCUPIED_SEAT_HELD`), notifying the event coordinator that physical desk resolution is required.

---

## 6. NEGATIVE SECURITY & ISOLATION TEST RESULTS

Three new specialized test suites were developed and executed to ensure these safeguards cannot be bypassed.

### A. Preflight Database Target Isolation Tests (`phase21-1-staging-preflight.test.ts`)
- **Suite**: `tests/unit/phase21-1-staging-preflight.test.ts`
- **Result**: 10/10 passing (Exit Code 0)
- **Scenarios Covered**:
  1. Masking database credentials in connection strings.
  2. Extracting database name from URLs with ports and query parameters.
  3. Detecting missing database names in connection strings.
  4. Injecting both `DATABASE_URL` and `DIRECT_URL` into subprocess environment.
  5. Failing closed when staging database URL is undefined.
  6. Failing closed when staging database name resolves to development database.
  7. Detecting development database in Prisma CLI datasource output.
  8. Accepting valid staging database in Prisma CLI datasource output.
  9. Failing closed when staging database port is non-standard or missing.
  10. Verifying that live query mismatch triggers immediate script failure.

### B. Mutating Test Database Safety Guard Tests (`phase21-1-db-safety-guard.test.ts`)
- **Suite**: `tests/unit/phase21-1-db-safety-guard.test.ts`
- **Result**: 11/11 passing (Exit Code 0)
- **Scenarios Covered**:
  1. Rejecting execution when `TARGET_DB_CONFIRMED_DISPOSABLE` is missing.
  2. Unconditionally prohibiting `sharrifna_dev` even when confirmed.
  3. Unconditionally prohibiting `sharrifna_staging` even when confirmed.
  4. Unconditionally prohibiting `sharrifna_prod` even when confirmed.
  5. Unconditionally prohibiting `postgres` default database even when confirmed.
  6. Rejecting unapproved database names (e.g. `client_events_db`) even when confirmed.
  7. Allowing approved disposable database `sharrifna_test` when confirmed.
  8. Allowing approved disposable database `sharrifna_disposable` when confirmed.
  9. Allowing suffix pattern `*_test_disposable` when confirmed.
  10. Dry-run mode permitting inspection without confirmation.
  11. Live database identity verification failing closed if PostgreSQL resolves to a different database.

### C. Refund Post-Check-In Policy Tests (`phase21-1-refund-checkin-policy.test.ts`)
- **Suite**: `tests/unit/phase21-1-refund-checkin-policy.test.ts`
- **Result**: 4/4 passing (Exit Code 0)
- **Scenarios Covered**:
  1. Full refund on pre-check-in booking releases seat back to `AVAILABLE`.
  2. Full refund on post-check-in booking preserves seat as `CHECKED_IN` and logs audit record.
  3. Associated ticket transitions to `REFUNDED` and admission credential transitions to `REVOKED`.
  4. Gate check-in scan with refunded credential returns `CREDENTIAL_REVOKED` and denies entry.

---

## 7. GLOBAL VERIFICATION BASELINE & EXIT CODES

All quality gates were executed and completed with clean exit codes:

| Verification Gate | Command Executed | Tests / Checks | Result | Exit Code |
| :--- | :--- | :--- | :--- | :--- |
| **TypeScript Typecheck** | `npm run typecheck` | 5 workspaces | 0 Errors | **0** |
| **Vitest Unit & Integration Suite** | `npm test` | 74 test files | **749 / 749 Passed** | **0** |
| **Payment Security Hardening** | `npx vitest run tests/unit/phase19-payment-webhook-security.test.ts` | 43 tests | **43 / 43 Passed** | **0** |
| **Webhook Remediation Tests** | `npx vitest run tests/unit/phase12e-webhook-security-remediation.test.ts` | 10 tests | **10 / 10 Passed** | **0** |
| **Phase 21.1 Preflight Tests** | `npx vitest run tests/unit/phase21-1-staging-preflight.test.ts` | 10 tests | **10 / 10 Passed** | **0** |
| **Phase 21.1 DB Safety Guard Tests**| `npx vitest run tests/unit/phase21-1-db-safety-guard.test.ts` | 11 tests | **11 / 11 Passed** | **0** |
| **Phase 21.1 Refund Policy Tests** | `npx vitest run tests/unit/phase21-1-refund-checkin-policy.test.ts` | 4 tests | **4 / 4 Passed** | **0** |
| **Next.js Production Build** | `npm run build` | 42 static/dynamic routes | Succeeded | **0** |
| **HTTP E2E Safety Dry-Run** | `node scripts/verify_real_http_e2e_journeys.mjs --dry-run` | Guard preconditions | Allowed (dry-run) | **0** |
| **Browser Acceptance Safety Dry-Run**| `node scripts/run_real_browser_acceptance_suite.mjs --dry-run` | Guard preconditions | Allowed (dry-run) | **0** |

---

## 8. REMAINING OPERATIONAL LIMITATIONS

The codebase has closed all software defects identified by the auditor. The following limitations are strictly operational and pending owner cloud infrastructure provisioning:

1. **Staging Database Provisioning**: `sharrifna_staging` remains an unprovisioned cloud endpoint. The preflight check correctly detects this state and fails closed until the owner provisions the staging PostgreSQL instance.
2. **Moyasar Test Merchant Webhook Secret**: The staging environment requires a valid test webhook secret (`sec_test_...`) provided by Moyasar's merchant dashboard once staging URL ingress is registered.
3. **Restricted Staging Ingress**: Staging deployment playbooks require VPN / IP whitelisting or Cloudflare Access to protect against public Internet scanning.

---

## 9. INDEPENDENT QA RE-AUDIT CHECKLIST

The Independent QA Auditor can verify this remediation using the following read-only commands:

```bash
# 1. Verify TypeScript type safety across all workspaces
npm run typecheck

# 2. Run the full unit and regression test suite
npm test

# 3. Verify the specialized Phase 21.1 regression suites
npx vitest run tests/unit/phase21-1-staging-preflight.test.ts
npx vitest run tests/unit/phase21-1-db-safety-guard.test.ts
npx vitest run tests/unit/phase21-1-refund-checkin-policy.test.ts

# 4. Verify payment webhook security suites
npx vitest run tests/unit/phase19-payment-webhook-security.test.ts
npx vitest run tests/unit/phase12e-webhook-security-remediation.test.ts

# 5. Verify database safety guard dry-run behavior
node scripts/verify_real_http_e2e_journeys.mjs --dry-run
node scripts/run_real_browser_acceptance_suite.mjs --dry-run

# 6. Verify production build
npm run build
```

---

## 10. OWNER APPROVAL REQUIREMENTS

Before proceeding to physical cloud deployment of the private staging environment, the platform owner must:

1. **Review and Accept the QA Re-Audit Report**: Ensure Independent QA confirms all three findings are resolved with `ACCEPT_FOR_PRIVATE_STAGING_DEPLOYMENT`.
2. **Provision Staging Cloud Infrastructure**: Create the staging PostgreSQL instance (`sharrifna_staging`), configure isolated credentials, and populate `.env.staging`.
3. **Authorize Git Commit & Tagging**: Issue explicit authorization to commit the validated Phase 21.1 changes to `main` and tag the release candidate (`v1.0.0-rc1`).

---

**Submitted by**: Lead Developer & Principal Application Architect  
**Classification**: `FINDINGS_FIXED_PENDING_INDEPENDENT_QA`  
**Date**: November 7, 2026
