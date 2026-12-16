# SHARRIFNA — Internal Product Gap & Architectural Risk Register

**Milestone:** Post-Phase 16 Internal Product Acceptance & Commercial Model Audit  
**Date:** October 28, 2026 (Updated & Reconciled)  
**Auditor:** Antigravity Autonomous Lead Architect  
**Status:** Canonical Living Audit  

---

## Executive Summary

This register catalogs all architectural, security, commercial, and functional gaps identified during the comprehensive internal audit and acceptance of SHARRIFNA (Phases A through 16). In accordance with the owner's directive:
> *"Complete internal product and simulation workflows first; defer all live external accounts, payment gateways, card processing, SMS/WhatsApp gateways, and production credentials until the final stage."*

Every item below is categorized by risk level, technical impact, location in the codebase, and proposed remediation path for Phase 17 / Final Production Go-Live.

---

## Gap Classification Matrix

| Gap ID | Category | Severity | Domain | Current State / Simulation Behavior | Resolution / Production Requirement | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **GAP-01** | Security & Privacy | **HIGH** | Banking & Payouts | AES-256-GCM encrypted payload (`enc_gcm_v1:...`) in PostgreSQL | Transparent in-memory decrypt + `maskIban` (`SA******************2345`) | **CLOSED** |
| **GAP-02** | Frontend & Export | **LOW** | Invitation Studio | Client-side PDF uses encapsulated high-resolution JPEG (`buildPdfFromJpeg`, 29.5 KB) | Embedded subsetted TTF Arabic fonts (Amiri/Cairo) for vector text | **CLOSED (Acceptable internal solution)** |
| **GAP-03** | Product Feature | **LOW** | Studio Video Export | MP4 export disabled to eliminate server render fleet | Client WebCodecs or dedicated AWS Lambda/Cloud Run ffmpeg worker | **DEFERRED** |
| **GAP-04** | Commercial / FinTech | **HIGH** | Payments & Checkout | Moyasar & Stripe running in `MOCK` webhook mode | Production Moyasar API keys, Apple Pay certificates, Mada testing | **BLOCKED (Phase 17)** |
| **GAP-05** | Infrastructure | **MEDIUM** | Distributed Caching | In-memory rate limiting & cache fallback | Upstash Redis connection string & cluster synchronization | **BLOCKED (Phase 17)** |
| **GAP-06** | Telephony / Comms | **MEDIUM** | Messaging Campaigns | Unifonic SMS & Meta WhatsApp running in `MOCK` adapter | CITC/CST licensed SMS sender ID + Meta Business API verification | **BLOCKED (Phase 17)** |
| **GAP-07** | Regulatory / Compliance | **HIGH** | Invoicing & Taxation | ZATCA-compliant 15% VAT calculation (Inclusive B2C, Exclusive B2B) | ZATCA Phase 2 Fatoora compliance (UBL 2.1 XML + ECDSA signed QR) | **BLOCKED (Phase 17)** |
| **GAP-08** | Artificial Intelligence | **LOW** | Studio & Assistants | Deterministic grounded fallback mode active (Zero hallucination) | Live Google Gemini 1.5/2.0 Flash / Pro API keys configured | **BLOCKED (Phase 17)** |
| **GAP-09** | Commercial Model | **MEDIUM** | Subscriptions | B2B default prices are PER_EVENT; recurring checkout blocked | Owner approval of dedicated monthly and yearly price schedules | **PENDING OWNER APPROVAL** |

---

## Detailed Gap Analyses & Remediation Blueprints

### GAP-01: Plaintext IBAN Storage in PostgreSQL (RESOLVED)
* **Severity:** High (Regulatory & Security) — **RESOLVED & CLOSED**
* **Location:** [`packages/database/src/admission-crypto.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/admission-crypto.ts), [`packages/database/src/commerce-services.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/commerce-services.ts)
* **Implementation Details:**
  * Implemented `encryptIban` and `decryptIban` using authenticated `aes-256-gcm` envelope encryption.
  * Stored format: `enc_gcm_v1:<nonceHex>:<authTagHex>:<ciphertextHex>`.
  * Backwards-compatible fallback automatically decrypts legacy plaintext if present.
  * Added `maskIban` displaying `SA******************2345` on all API and UI outputs.
  * Successfully migrated 100% of existing rows in PostgreSQL (`7 of 7` records verified encrypted at rest). Zero data loss.
* **Status:** **CLOSED & VERIFIED** in PostgreSQL test suite.

---

### GAP-02: Client-Side PDF Vector Arabic Typography
* **Severity:** Low (User Experience) — **RESOLVED & VERIFIED FOR INTERNAL PRODUCT**
* **Location:** [`packages/shared/src/invitation-layers.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/shared/src/invitation-layers.ts), [`apps/web/src/components/InvitationStudio.tsx`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/components/InvitationStudio.tsx)
* **Current State:**
  * Generates structurally valid ISO 32000-1 PDF (`%PDF-1.4`) with MediaBox, Catalog, Pages, Content Streams, and Trailer.
  * In the browser client, rasterizes the SVG layer DOM to a canvas JPEG stream wrapped in the PDF container (`buildPdfFromJpeg`, 29,582 bytes), preserving pixel-perfect Arabic calligraphy and zero text clipping.
  * Verified in real browser test suite with valid binary headers and decodable JPEG stream.
* **Status:** **CLOSED** for internal product acceptance. Vector text embedding with HarfBuzz font subsetting remains an optional Phase 17 enhancement.

---

### GAP-03: MP4 Invitation Animation Video Export
* **Severity:** Low (Deferred Scope Decision)
* **Location:** [`apps/web/src/components/InvitationStudio.tsx`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/components/InvitationStudio.tsx)
* **Current State:**
  * MP4 export button clearly communicates: *"MP4 export is currently reserved to avoid heavy server infrastructure costs"*.
  * Static formats (SVG, PNG, JPEG, PDF) are 100% operational client-side.
* **Remediation Blueprint for Phase 17:**
  1. Client-Side: WebCodecs API (`VideoEncoder` + `mp4-muxer`) in modern chromium browsers to generate 1080x1920 H.264 MP4 clips without backend infrastructure.
  2. Server-Side: Serverless Remotion / FFmpeg worker on AWS Lambda container / Cloud Run.
* **Status:** **DEFERRED PER OWNER COST MINIMIZATION DIRECTIVE**.

---

### GAP-04: Live FinTech & Payment Gateway Deferral
* **Severity:** High (Pre-Launch Mandatory)
* **Location:** [`packages/database/src/commerce-services.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/commerce-services.ts), [`apps/web/src/app/api/v1/billing/simulate-checkout/route.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/app/api/v1/billing/simulate-checkout/route.ts)
* **Current State:**
  * Full financial state machine implemented: 5% platform fee calculation, 15% VAT on fee, integer halala arithmetic, durable webhook deduplication, overdraft prevention.
  * Ticket refund simulation and immediate gate revocation (`CREDENTIAL_REVOKED`) fully implemented and verified.
  * Operating under `MOCK` provider simulation mode.
* **Remediation Blueprint for Phase 17:**
  1. Acquire Moyasar production merchant ID and secret keys.
  2. Implement Moyasar Form SDK / Apple Pay domain association file (`.well-known/apple-developer-merchantid-domain-association`).
  3. Deploy webhook endpoint with cryptographic HMAC SHA-256 signature verification.
* **Status:** **BLOCKED AWAITING OWNER PHASE 17 ACTIVATION**.

---

### GAP-05: Distributed Redis Cache & Lock Clustering
* **Severity:** Medium (Scalability)
* **Location:** [`packages/database/src/services.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/services.ts)
* **Current State:**
  * System gracefully degrades to in-memory rate limiting (`memoryStore`) when `UPSTASH_REDIS_REST_URL` is omitted.
  * In single-server environments (e.g. current Next.js production node), in-memory rate limiting works reliably.
  * In multi-container autoscaling clusters (e.g. Kubernetes, AWS ECS), rate limiting and admission tokens must be backed by distributed Redis.
* **Remediation Blueprint for Phase 17:**
  1. Provision Upstash Redis or AWS ElastiCache cluster.
  2. Supply `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
* **Status:** **BLOCKED AWAITING CLOUD DEPLOYMENT**.

---

### GAP-06: Telephony & Messaging Provider Activation
* **Severity:** Medium (Pre-Launch Communications)
* **Location:** [`packages/shared/src/message-delivery.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/shared/src/message-delivery.ts)
* **Current State:**
  * Mock messaging provider logs outbound SMS/WhatsApp to database table `message_recipients` with delivery statuses.
  * Circuit breaker and fail-closed security invariants verified.
* **Remediation Blueprint for Phase 17:**
  1. Supply Unifonic / Twilio API keys and CITC-registered Sender ID for Saudi SMS.
  2. Supply Meta WhatsApp Cloud API credentials and register approved template message definitions.
* **Status:** **BLOCKED AWAITING TELECOM CREDENTIALS (PHASE 17)**.

---

### GAP-07: Invoicing & ZATCA Phase 2 E-Invoicing
* **Severity:** High (Regulatory Compliance)
* **Location:** [`packages/shared/src/tax-calculator.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/shared/src/tax-calculator.ts), [`packages/database/src/commerce-services.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/commerce-services.ts)
* **Current State:**
  * Calculates exact 15% Saudi VAT (inclusive for B2C consumer orders, exclusive itemized for B2B subscription invoices).
  * Integer halala rounding rules conform to Saudi ZATCA standards.
* **Remediation Blueprint for Phase 17:**
  1. Implement ZATCA Phase 2 cryptographic invoice signing (ECDSA secp256k1) and UBL 2.1 XML generation if required for enterprise clients.
* **Status:** **BLOCKED AWAITING OWNER TAX & ZATCA REGISTRATION DETAILS**.

---

### GAP-08: Live LLM / Artificial Intelligence Provider
* **Severity:** Low (Enhanced User Experience)
* **Location:** [`packages/database/src/intelligence-services.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/intelligence-services.ts)
* **Current State:**
  * Grounded zero-hallucination assistant answers budget, task, timeline, and vendor queries from PostgreSQL rows.
  * Operational Risk Advisor computes readiness scores (0–100) and prioritized recommendations.
  * All responses are deterministic and fact-based.
* **Remediation Blueprint for Phase 17:**
  1. Add Google Gemini 2.0 Flash / Pro API key (`GEMINI_API_KEY`) for conversational prose enhancements and open-ended guest concierge chatbot.
* **Status:** **BLOCKED AWAITING GEMINI API KEY (PHASE 17)**.

---

### GAP-09: Commercial Recurring Subscriptions Model
* **Severity:** Medium (Commercial Decision)
* **Location:** [`packages/shared/src/plans.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/shared/src/plans.ts), [`packages/database/src/commerce-services.ts`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/packages/database/src/commerce-services.ts)
* **Current State:**
  * B2B approved catalog prices (499, 1,499, 3,499 SAR) are strictly classified as single-event passes (`PER_EVENT`).
  * Recurring `MONTHLY` or `YEARLY` checkouts fail safely with `RECURRING_SCHEDULE_PENDING`.
* **Owner Action Required:** Formally approve distinct recurring price schedules or confirm single-event model for initial launch.
* **Status:** **PENDING OWNER DIRECTION**.
