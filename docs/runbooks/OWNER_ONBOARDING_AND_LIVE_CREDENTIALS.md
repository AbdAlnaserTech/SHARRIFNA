# SHARRIFNA (شَرِّفنا) — Owner Onboarding & Live Credentials Activation Guide
**Phase 12: Production Go-Live Operational Guide**
*Status: Stored for Final Owner Account Activation Stage*

---

## 1. Overview
All technical adapters, request/response contracts, circuit breakers, timeout policies, idempotency engines, and webhook signature handlers have been fully engineered and contract-tested.

At this stage, technical progress is complete and providers safely fail closed without live credentials. When the business owner is ready to execute live production activation, this checklist defines the exact external accounts, business credentials, and DNS records required.

---

## 2. Onboarding Requirements Matrix

### A. Moyasar (Live Saudi Payment Gateway)
*Required for live credit card, Mada, and Apple Pay processing.*
- [ ] **Moyasar Merchant Account:** Verified live merchant account via Moyasar Dashboard (https://dashboard.moyasar.com).
- [ ] **Live Secret Key (`MOYASAR_API_KEY`):** Production secret key starting with `sk_live_...` (kept securely on the server).
- [ ] **Live Publishable Key (`MOYASAR_PUBLISHABLE_KEY`):** Public key starting with `pk_live_...` for client-side forms and Apple Pay session validation.
- [ ] **Webhook Shared Secret (`MOYASAR_WEBHOOK_SECRET`):** Shared secret configured in Moyasar Dashboard for timing-safe signature verification (`x-moyasar-secret`).
- [ ] **Production Webhook URL:** `https://[production-domain]/api/v1/webhooks/payments/moyasar`.
- [ ] **Production Callback / Return URLs:**
  - Success Return URL: `https://[production-domain]/orders/{orderReference}?status=paid`
  - Failure/Cancel Return URL: `https://[production-domain]/orders/{orderReference}?status=failed`
- [ ] **Merchant Verification Requirements:**
  - Active Commercial Registration (CR / سجل تجاري) issued by Ministry of Commerce.
  - Tax Identification Number (TIN / الرقم الضريبي) issued by ZATCA.
  - National Address registration proof.
  - Authorized signatory ID / National ID.
- [ ] **Settlement & Bank Details:**
  - Corporate Saudi Bank Account IBAN certificate in SAR currency matching the CR business name.
  - Settlement frequency configuration (Daily / Weekly T+1 settlement).
- [ ] **Test-to-Live Activation Steps:**
  1. Complete KYC verification on Moyasar Dashboard.
  2. Switch dashboard toggle from "Test" to "Live".
  3. Generate Live API Keys (`sk_live_...` and `pk_live_...`).
  4. Register the production Webhook endpoint URL with event subscriptions: `payment_paid`, `payment_failed`, `payment_refunded`.
  5. Copy the generated Webhook Secret into Vercel production environment variables.
  6. Execute a controlled 1.00 SAR live transaction to confirm end-to-end settlement, then refund it.

### B. Google Gemini AI (Production Language Model)
*Required for premium elegant Arabic invitation copy, event tone rewriting, and theme generation.*
- [ ] **Google Cloud Console Project:** Enabled Gemini API with billing account.
- [ ] **Production API Key (`GEMINI_API_KEY`):** High-quota production key (`AIzaSy...`).
- [ ] **Model Selection (`GEMINI_DEFAULT_MODEL`):** `gemini-2.5-flash` for high-throughput copywriting and `gemini-2.5-pro` for high rhetoric.
- [ ] **API Endpoint Quota:** Minimum 60 RPM (requests per minute) to support concurrent event organizers.

### C. Meta WhatsApp Cloud API (Official Business Messaging)
*Required for WhatsApp digital event invitations, RSVP reminders, and ticket passes.*
- [ ] **Meta Business Suite Account:** Verified business status (Meta Business Verification).
- [ ] **WhatsApp Business Account (WABA):** ID (`META_WA_BUSINESS_ACCOUNT_ID`).
- [ ] **Phone Number ID (`META_WA_PHONE_NUMBER_ID`):** Dedicated Saudi number (e.g., `+9665xxxxxxxx`).
- [ ] **Permanent Access Token (`META_WA_ACCESS_TOKEN`):** Generated from Meta System User with `whatsapp_business_messaging` and `whatsapp_business_management` permissions.
- [ ] **Webhook App Secret (`META_WA_APP_SECRET`):** Meta App Secret used for `x-hub-signature-256` HMAC validation.
- [ ] **Webhook Verify Token (`META_WA_VERIFY_TOKEN`):** Secret string for initial Webhook Handshake.
- [ ] **Template Approval:** Submit the standard 8 Arabic invitation templates (`sharrifna_invitation_v1`, `sharrifna_rsvp_reminder_v1`, etc.) for Meta approval.

### D. Unifonic (Saudi / GCC Carrier SMS Gateway)
*Required for carrier SMS invitations and admission code alerts.*
- [ ] **Unifonic Account:** Active account with Saudi domestic carrier routing.
- [ ] **Application SID (`UNIFONIC_APP_SID`):** Active AppSid.
- [ ] **Registered Sender ID (`UNIFONIC_SENDER_ID`):** Official CITC-approved alphanumeric sender name (e.g., `SHARRIFNA`).
- [ ] **CITC Compliance Documentation:** Commercial registration, authorization letter, and brand registry documentation for Saudi Communications, Space & Technology Commission (CITC).
- [ ] **Webhook Shared Secret (`UNIFONIC_WEBHOOK_SECRET`):** For delivery status callbacks (`x-unifonic-secret`).

### E. Resend (Transactional Email Gateway)
*Required for branded HTML email invitations and e-ticket receipts.*
- [ ] **Resend Account:** Production tier account.
- [ ] **Production API Key (`RESEND_API_KEY`):** Starts with `re_live_...`.
- [ ] **Sender Email (`EMAIL_FROM`):** `SHARRIFNA Invitations <invitations@sharrifna.sa>`.
- [ ] **Webhook Secret (`RESEND_WEBHOOK_SECRET`):** For Svix signature verification (`svix-signature`).

### F. Production Domain & DNS Delegation (SaudiNIC / Registrar)
*Required for production apex routing and cryptographic email authentication.*
- [ ] **Apex Domain Decision:** Final owner confirmation on apex domain (e.g. `sharrifna.sa`).
- [ ] **Vercel Edge Routing:**
  - `A Record`: `@` -> `76.76.21.21`
  - `CNAME Record`: `www` -> `cname.vercel-dns.com`
- [ ] **Email Authentication Records:**
  - `SPF (TXT)`: `@` -> `v=spf1 include:resend.com ~all`
  - `DKIM (TXT/CNAME)`: `resend._domainkey` -> provided by Resend
  - `DMARC (TXT)`: `_dmarc` -> `v=DMARC1; p=reject; sp=reject; pct=100; rua=mailto:dmarc-reports@sharrifna.sa`

---

## 3. Environment Variable Injection Template for Vercel Production

Once the owner secures the above credentials, inject them into Vercel Project Settings > Environment Variables (Scope: `Production` only):

```bash
# --- Payments ---
PAYMENT_PROVIDER=MOYASAR
MOYASAR_API_KEY=sk_live_...
MOYASAR_PUBLISHABLE_KEY=pk_live_...
MOYASAR_WEBHOOK_SECRET=...

# --- AI ---
AI_PROVIDER=GEMINI
GEMINI_API_KEY=AIzaSy...
GEMINI_DEFAULT_MODEL=gemini-2.5-flash

# --- WhatsApp ---
MESSAGING_PROVIDER=META_WHATSAPP
META_WA_PHONE_NUMBER_ID=...
META_WA_ACCESS_TOKEN=EAAG...
META_WA_APP_SECRET=...
META_WA_VERIFY_TOKEN=...

# --- SMS ---
UNIFONIC_APP_SID=...
UNIFONIC_SENDER_ID=SHARRIFNA
UNIFONIC_WEBHOOK_SECRET=...

# --- Email ---
RESEND_API_KEY=re_live_...
RESEND_WEBHOOK_SECRET=...
EMAIL_FROM="SHARRIFNA Invitations <invitations@sharrifna.sa>"
```
