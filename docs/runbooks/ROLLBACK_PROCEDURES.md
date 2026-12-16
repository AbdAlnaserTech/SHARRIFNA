# SHARRIFNA (شَرِّفنا) — Production Rollback Procedures

## 1. Application Layer Instant Rollback (Vercel)

Vercel provides atomic, immutable deployment artifacts. In the event of a breaking regression or critical failure in a new deployment:

### 1.1 Instant Dashboard Rollback (< 30 Seconds)
1. Open the [Vercel Dashboard](https://vercel.com) -> Navigate to the SHARRIFNA Production Project.
2. Select **Deployments** -> Locate the last verified healthy deployment (e.g., Phase 11B acceptance commit).
3. Click the options menu (`...`) next to the deployment -> Click **Instant Rollback**.
4. Vercel edge routers immediately redirect 100% of global DNS and edge traffic to the previous healthy build artifact with zero downtime.

### 1.2 CLI Instant Rollback
```bash
vercel rollback [DEPLOYMENT_URL_OR_ID]
```

---

## 2. Database Schema Rollback Policy (Expand / Contract)

Prisma schema migrations in production are strictly forward-compatible. Destructive rollbacks (`DOWN` migrations) are forbidden in production because dropping columns or tables destroys live customer data.

### 2.1 The Two-Phase Migration Rule
- **Phase 1 (Expand):**
  - Add new columns as `NULLABLE` or with safe default values.
  - Deploy application code that reads the old column while writing to both old and new.
- **Phase 2 (Contract):**
  - Migrate legacy records in background batches.
  - Deploy code reading exclusively from the new column.
  - Mark old column deprecated and remove only after two successful release cycles.

### 2.2 Emergency Database Rollback (Data Corruption Scenario)
If an unauthorized or corrupting migration was executed against production:
1. Immediately activate Maintenance Mode to freeze writes:
   - In Vercel Environment Variables: Set `MAINTENANCE_MODE=true`.
2. Provision an isolated recovery database from the latest PITR snapshot (see `BACKUP_AND_RESTORE_VERIFICATION.md`).
3. Apply schema migrations up to the last known good migration:
   ```bash
   npx prisma migrate resolve --rolled-back [MIGRATION_NAME] --schema=packages/database/prisma/schema.prisma
   ```
4. Verify table integrity and foreign keys.
5. Repoint Vercel `DATABASE_URL` pooler and `DIRECT_URL`.
6. Set `MAINTENANCE_MODE=false`.

---

## 3. Environment Secret Rollback

If a secret or credential rotation resulted in broken connectivity or invalid tokens:
1. Re-issue or retrieve the previous valid credential from the provider console.
2. Update Vercel environment variables:
   ```bash
   vercel env rm [KEY] production
   vercel env add [KEY] production
   ```
3. Trigger an immediate redeployment:
   ```bash
   vercel redeploy [DEPLOYMENT_ID]
   ```
4. Verify `/api/health/ready` returns HTTP 200 with all subsystems connected.

---

## 4. Post-Rollback Verification Checklist
- [ ] `/api/health/live` returns HTTP 200 `{"status":"ok"}`.
- [ ] `/api/health/ready` returns HTTP 200 with `database: connected` and `redis: connected`.
- [ ] Run automated smoke suite against staging or verified production endpoint:
  ```bash
  npm test tests/e2e/phase11-staging-uat.test.ts
  ```
- [ ] Verify `x-request-id` headers and absence of 500 error spikes in edge logs.
- [ ] Declare incident closed and document findings in Post-Incident Review.
