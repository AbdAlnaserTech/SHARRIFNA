# SHARRIFNA (شَرِّفنا) — Production UAT Execution Runbook
**Phase 12E: Owner-Led Production Acceptance & Sign-Off Checklist**

## 1. Overview & Purpose
This runbook provides the definitive 10-step operational execution sequence for the business owner and technical lead when proceeding from technical readiness into live production acceptance and Go-Live.

> [!IMPORTANT]
> **NO LIVE EXECUTION DURING PHASE 12E PREPARATION**
> Phase 12E represents documentation, test matrix design, and acceptance planning only. No external provider credentials, live charges, domain delegations, or destructive cloud actions may be executed until this checklist is formally initiated by the business owner.

---

## 2. The 10-Step Owner Execution Checklist

```mermaid
flowchart TD
    S1["1. Confirm Production Domain"] --> S2["2. Activate External Accounts"]
    S2 --> S3["3. Inject Production Credentials"]
    S3 --> S4["4. Verify Health & Classification"]
    S4 --> S5["5. Execute Blocked Provider UAT"]
    S5 --> S6["6. Perform Isolated Restore Drill"]
    S6 --> S7["7. Execute Full Production UAT"]
    S7 --> S8["8. Triage & Resolve Defects"]
    S8 --> S9["9. Formal Acceptance Sign-Off"]
    S9 --> S10["10. Proceed to Public Go-Live"]
```

### Step 1: Confirm Production Custom Domain
- [ ] Confirm official business domain decision (e.g. apex domain registration).
- [ ] Document DNS registrar delegation target.
- [ ] Update `CUSTOM_DOMAIN_STATUS` from `PENDING_OWNER_CONFIRMATION` to `CONFIRMED`.
- [ ] Configure Vercel custom domain mapping and verify SSL/TLS certificate issuance.

### Step 2: Activate External Provider Accounts
- [ ] Complete business commercial registration (CR / TIN) KYC for **Moyasar** merchant portal.
- [ ] Provision Google Cloud Console project with **Gemini AI** enterprise quota.
- [ ] Verify **Meta WhatsApp Business** account and register approved WhatsApp message templates.
- [ ] Verify **Unifonic** SMS enterprise account and obtain CITC sender ID approval (`SHARRIFNA`).
- [ ] Provision **Resend** enterprise email domain with DKIM, SPF, and DMARC TXT records.

### Step 3: Inject Production Credentials into Vercel
- [ ] In Vercel Project Settings > Environment Variables (Scope: `production` only):
  - `MOYASAR_API_KEY`: `sk_live_...`
  - `MOYASAR_PUBLISHABLE_KEY`: `pk_live_...`
  - `MOYASAR_WEBHOOK_SECRET`: `whsec_...`
  - `GEMINI_API_KEY`: `AIzaSy...`
  - `META_WHATSAPP_TOKEN`: `EAA...`
  - `META_WHATSAPP_PHONE_NUMBER_ID`: `10...`
  - `UNIFONIC_APP_SID`: `app_...`
  - `UNIFONIC_SENDER_ID`: `SHARRIFNA`
  - `RESEND_API_KEY`: `re_...`
  - `NEXT_PUBLIC_APP_URL`: Confirmed production domain URL.
- [ ] Trigger zero-cache production redeployment: `vercel redeploy --prod`.

### Step 4: Verify Health & Provider Classification
- [ ] Request `GET https://[production-domain]/api/health/live` -> Expect HTTP 200 `{"status":"ok"}`.
- [ ] Request `GET https://[production-domain]/api/health/ready` -> Expect HTTP 200:
  - `status: "ready"`
  - `database: "connected"`, `database.classification: "PRODUCTION_VERIFIED"`
  - `redis: "connected"`, `redis.classification: "PRODUCTION_VERIFIED"`
  - `providers.moyasar.status: "CONFIGURED"`
  - `providers.gemini.status: "CONFIGURED"`
  - `providers.whatsapp.status: "CONFIGURED"`
  - `providers.unifonic.status: "CONFIGURED"`
  - `providers.resend.status: "CONFIGURED"`
  - `launchReadiness: "ready"`

### Step 5: Execute Blocked Provider UAT Cases
- [ ] **Moyasar (UAT-41 / UAT-PAY-LIVE):** Execute controlled 1.00 SAR live test transaction via Mada / Apple Pay, verify atomic 128-bit ticket issuance, and verify test refund. *(Immediate check: 3DS authorization & webhook confirmation. Delayed follow-up: SARIE T+1 merchant settlement).*
- [ ] **Gemini AI (UAT-42 / UAT-INV-LIVE):** Generate premium elegant Arabic invitation copy suggestion, verify prompt safety, and verify AI credit deduction in wallet ledger.
- [ ] **WhatsApp (UAT-43 / UAT-MSG-WA-LIVE):** Dispatch test invitation to authorized owner mobile number, verify Meta Graph API 200 acceptance and template delivery. *(Delayed follow-up: recipient read receipt).*
- [ ] **SMS (UAT-44 / UAT-MSG-SMS-LIVE):** Dispatch test OTP/invitation via Unifonic, verify CITC sender tag `SHARRIFNA`. *(Delayed follow-up: telecom carrier delivery latency).*
- [ ] **Email (UAT-45 / UAT-MSG-EML-LIVE):** Dispatch test invitation via Resend, verify DKIM, SPF, and DMARC alignment headers. *(Delayed follow-up: seed mailbox inbox vs spam placement during domain warmup).*

### Step 6: Perform Isolated Supabase Cloud Restore Drill (UAT-46 / UAT-DR-RESTORE-LIVE)
- [ ] Access Supabase production console -> Check backup snapshot availability and confirm active plan capability.
  > [!NOTE]
  > PITR capability is currently classified as `PITR = NOT_VERIFIED`. Do NOT assume continuous WAL archiving checkpoints unless verified on an active Supabase Pro/Enterprise tier.
- [ ] In Supabase management console, provision an isolated secondary target database (e.g. `sharrifna-dr-verification`).
- [ ] Execute snapshot restore into the isolated secondary target.
- [ ] **Immediate Restore Acceptance Checks:**
  - [ ] Database becomes healthy and accepts queries.
  - [ ] Schema parity verified across all **33 PostgreSQL tables** (`ACTUAL_CURRENT_TABLE_COUNT = 33`).
  - [ ] Schema migration check passes with zero pending migrations:
    ```bash
    DATABASE_URL="postgres://..." npx prisma migrate status --schema=packages/database/prisma/schema.prisma
    ```
  - [ ] Verify `EventType.NEWBORN` enum is present in `events` table definitions.
  - [ ] Foreign key and relational integrity verified across all restored entities.
  - [ ] Confirm zero mutation, connection drop, or disruption to the primary production database.
- [ ] **Conditional PITR Acceptance Checks:**
  - **IF** Supabase plan supports and enables PITR:
    - [ ] Verify continuous WAL archiving checkpoints.
    - [ ] Test point-in-time restore to a target timestamp ($T - 15\text{ min}$).
  - **ELSE**:
    - [ ] Record PITR validation as `NOT_APPLICABLE` (if plan does not include PITR) or `BLOCKED_OWNER_ACTION` (pending owner plan upgrade).
- [ ] Update `BACKUP_AND_RESTORE_VERIFICATION` status to `READY` upon successful isolated restore.

### Step 7: Execute Full Production UAT Matrix
- [ ] Walk through all 46 scenarios in the Master UAT Matrix across all 10 operational domains.
- [ ] Test with all defined user roles: `OWNER`, `ADMIN`, `MEMBER`, `STAFF`, `SCANNER`, and `GUEST`.
- [ ] Capture evidence for every scenario following the Phase 12E Evidence Standard (timestamp, actor, status, screenshots, correlation IDs).

### Step 8: Triage & Resolve Defects
- [ ] Log any unexpected behaviors into the defect tracker.
- [ ] Classify severity: `P0` (Critical blocker), `P1` (Major), `P2` (Moderate), `P3` (Minor).
- [ ] Enforce the Exit Invariant: Zero open P0 or P1 defects allowed for production launch.

### Step 9: Formal Acceptance Sign-Off
- [ ] Business Owner and Engineering Lead review the completed UAT evidence log.
- [ ] Validate:
  - 100% of core user journeys PASSED.
  - 100% of security regression checks PASSED.
  - Zero data integrity or multi-tenant leaks.
  - Payment and ticket check-in invariants verified.
- [ ] Execute formal sign-off document.

### Step 10: Proceed to Public Go-Live
- [ ] Remove `MAINTENANCE_MODE` if active.
- [ ] Switch marketing DNS / promotional links to live production domain.
- [ ] Open platform for public event organizers and attendees.
- [ ] Transition operational team into Post-Launch Monitoring (see `PRODUCTION_MONITORING.md`).
