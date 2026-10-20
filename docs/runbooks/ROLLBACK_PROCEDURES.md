# SHARRIFNA (شَرِّفنا) — Production Rollback Procedures

## 1. Application Layer Instant Rollback (Vercel)
In the event of a breaking deployment in production:
1. **Instant Target Redeploy via Vercel Dashboard / CLI:**
   - Navigate to Vercel Deployments -> Select last verified stable deployment (e.g., Phase 11B acceptance commit).
   - Click **Instant Rollback** or promote previous deployment via CLI:
     ```bash
     vercel rollback [DEPLOYMENT_URL_OR_ID]
     ```
2. **Traffic Migration:**
   - Vercel Edge automatically reroutes 100% of global DNS and edge traffic to the previous build artifact within seconds with zero downtime.

---

## 2. Database Schema Migration Rollback Policy
Prisma uses forward-compatible migrations. Destructive rollback (`DOWN` migrations) can cause irreparable customer data loss.
- **Rule 1:** Destructive schema alterations (dropping columns/tables) are strictly prohibited in production.
- **Rule 2:** Use **Expand / Contract (Two-Phase Migration)**:
  - Phase 1 (Expand): Add new nullable column or table.
  - Phase 2 (Contract): Remove deprecated columns only after two stable release cycles.
- **Emergency Database Restore Procedure:**
  If irreversible database corruption occurs:
  1. Trigger maintenance mode: `MAINTENANCE_MODE=true`.
  2. Restore from authoritative daily encrypted snapshot into isolated database.
  3. Validate table integrity and restore manifest.
  4. Repoint `DATABASE_URL` pooler string.
  5. Deactivate maintenance mode.

---

## 3. Environment Secret Rollback
If a credential was updated incorrectly:
1. Re-issue valid credential from the cloud provider (Supabase, Upstash, Moyasar).
2. Update Vercel Environment Variables:
   - `vercel env rm [KEY] production`
   - `vercel env add [KEY] production`
3. Trigger a zero-cache production build or redeployment.
4. Verify `/api/health/ready` returns HTTP 200 `ready`.
