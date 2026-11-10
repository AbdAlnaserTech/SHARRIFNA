# SHARRIFNA (شَرِّفنا) — Production Readiness & Release Preflight
**Document ID**: `SHARRIFNA-PROD-READINESS-2026-10-30`  
**Classification**: Production Deployment Preflight & Operational Runbook  
**Authority**: Lead Autonomous Engineering Agent & Technical Director  
**Date**: October 30, 2026  
**Status**: READY FOR PRODUCTION (Awaiting Owner Deploy Authorization)

---

## 1. Executive Summary

The SHARRIFNA platform has completed all preflight verification steps, security audits, automated test suites (597 tests passing), and real-browser journey inspections.

The codebase is technically ready for production deployment. In accordance with the Autonomous Execution Authority, **no code will be pushed to remote repositories or deployed to production without explicit owner approval.**

---

## 2. Preflight Verification Checklist

| Preflight Item | Requirement | Observed Status | Sign-off |
| :--- | :--- | :--- | :---: |
| **Monorepo Typecheck** | Zero TypeScript compilation errors across all 5 packages | Clean exit code 0 (`tsc --noEmit`) | **PASSED** |
| **Automated Tests** | 100% pass rate across all unit, concurrency, security suites | 597/597 tests passed (0 failures) | **PASSED** |
| **Next.js Production Build** | Standalone production bundle compilation | Build completed without errors | **PASSED** |
| **Database Migrations** | Authoritative Prisma schema up-to-date with PostgreSQL | All 12 migrations applied, 0 pending | **PASSED** |
| **CSRF & Origin Hardening** | Protect signup and APIs against unauthorized cross-origin requests | Verified in browser and tests | **PASSED** |
| **Commercial Model** | Enforce approved Per-Event pricing (B2C: SAR 49-899, B2B: SAR 499-3,499) | Confirmed in code & tests | **PASSED** |
| **Zero Sensitive Logging** | Prevent raw tokens, decrypted IBANs, and passwords in logs | Verified in audit logger | **PASSED** |
| **Hardware Scanner Support** | HID Keyboard Wedge listener for USB & Bluetooth QR scanners | Verified in GateScanner & tests | **PASSED** |

---

## 3. Environment Variable Inventory

All required environment variables must be configured in the production environment (e.g. Vercel Project Settings) without exposing secret values:

| Variable Name | Purpose | Production Expectation |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL 16 pooled connection string | Required (e.g. Supabase, Neon, AWS RDS) |
| `DIRECT_URL` | Direct connection string for Prisma migrations | Required |
| `SHARRIFNA_AUTH_SECRET` | 256-bit secret for session token signing and verification | Required (High Entropy) |
| `SHARRIFNA_ADMISSION_ENCRYPTION_KEY` | 256-bit AES-256-GCM encryption key for QR admission tokens | Required (32 bytes hex) |
| `SHARRIFNA_IBAN_ENCRYPTION_KEY` | 256-bit AES-256-GCM encryption key for organizer payout IBANs | Required (32 bytes hex) |
| `NEXT_PUBLIC_APP_URL` | Authoritative public website origin (e.g. `https://sharrifna.com`) | Required for CSRF origin check |
| `UPSTASH_REDIS_REST_URL` | Redis URL for distributed rate-limiting (optional fallback in memory) | Optional |
| `UPSTASH_REDIS_REST_TOKEN`| Redis auth token (optional fallback in memory) | Optional |

---

## 4. Controlled Deployment Procedure (Upon Owner Authorization)

When the owner authorizes deployment:

1. **Local Preflight Sanity**:
   ```bash
   npm run typecheck
   npm run test
   npm run build --workspace=@sharrifna/web
   ```
2. **Review Pending Commits**:
   Verify that all 13 local commits ahead of `origin/main` are clean, well-annotated, and preserve the commercial pricing model.
3. **Push to Remote Main**:
   ```bash
   git push origin main
   ```
4. **Monitor Vercel Deployment**:
   - Vercel automatically detects the push to `main` and initiates the production build.
   - Verify deployment logs for successful Next.js optimization.
5. **Post-Deployment Smoke Test**:
   - Open production URL in incognito browser.
   - Perform user signup / login.
   - Verify `/pricing` displays approved per-event pricing in SAR.
   - Test `/events/[id]/gate` camera and hardware scanner readiness.

---

## 5. Rollback Contingency Plan

If an unexpected production incident occurs:
1. **Immediate Vercel Rollback**:
   In Vercel Dashboard -> Deployments, click on the previous stable production deployment and select **"Instant Rollback"** (completes in <10 seconds without rebuilding).
2. **Database Reversibility**:
   All database changes are backward-compatible. No columns or tables were dropped.
3. **Incident Escalation**:
   Log the incident details in `docs/release/INCIDENT_LOG.md` and report immediately to the owner.

---

## 6. Operational Boundaries & External Dependencies

SHARRIFNA provides the software platform. The following external integrations are currently running in verified test/sandbox mode and will transition to live production only upon owner authorization:
- **Payment Gateway**: Simulated sandbox active. Production mada, Apple Pay, and Visa/Mastercard processing requires connecting approved merchant credentials (e.g. Moyasar, HyperPay, Stripe).
- **Messaging Service**: Internal delivery queue and direct WhatsApp share links active. Direct WhatsApp Business API sending requires Meta / Twilio approved sender credentials.
- **Venue Hardware & Staff**: Event organizers are responsible for providing physical scanners, smartphones, gate personnel, and venue internet connectivity.
