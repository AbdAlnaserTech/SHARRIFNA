# SHARRIFNA — Phase 16 Commerce & Monetization Implementation Plan
## Pre-Flight Engineering Audit & Gap Analysis

**Document Reference**: `docs/phase16/phase16-commerce-monetization-plan.md`  
**Review Date**: October 25, 2026  
**Audited Commit Hash**: `161a5a26ced0b75c45161589299c63eca0b44de7` (`161a5a2`)  
**Audited Branch**: `main`  
**Phase 15 Status**: **PARTIAL PASS — NOT CLOSED**  
**Phase 16 Status**: **STRICTLY LOCKED — AUDIT AND PLANNING ONLY (NO IMPLEMENTATION)**  
**PostgreSQL Concurrency Certification**: **BLOCKED / NOT VERIFIED**  
**Contractual Scope Status**: **UNVERIFIED**  

---

## 1. Executive Summary

This pre-flight audit evaluates SHARRIFNA's current technical baseline for commerce, subscription management, payment processing, ticket sales, feature entitlements, and monetization at commit `161a5a2`.

### Core Architectural Findings:
1. **Two Distinct Commerce Domains**:
   - **Ticket Commerce (B2C Event Ticketing)**: Architecturally well-developed at the code level. Multi-tier ticket types, server-authoritative pricing, atomic 15-minute reservations, idempotent payment fulfillment, cryptographically signed admission credentials (`AdmissionCredential`), refund revocation, and reporting metrics are fully implemented and tested in `vitest` against `memoryStore`.
   - **SaaS Subscription Monetization (B2C/B2B Platform Subscriptions)**: Present as **data models, seed constants, marketing UI, and manual admin assignment**, but **completely missing automated self-service checkout, payment initiation, recurring billing cycles, dunning/retry logic, and customer-facing subscription management**.
2. **Pricing & Package Discrepancies**:
   - The repository defines 4 B2C packages and 4 B2B packages in `@sharrifna/shared` (`DEFAULT_PLANS`) and renders them on `/pricing`.
   - **Price Mismatches**:
     - B2C Professional: Code has **399 SAR** (`39900` minor); user specification requires **449 SAR**.
     - B2C Luxury: Code has **799 SAR** (`79900` minor); user specification requires **899 SAR**.
     - B2B Starter: Code configures `billingModel: "MONTHLY"` at **499 SAR/mo**; user specification defines it as **499 SAR per event**.
     - B2B Professional: Code has **2,999 SAR** (`299900` minor); user specification requires **3,499 SAR**.
   - Clicking "Select Plan" on `/pricing` merely links to `/events/new` or `/contact`. No payment gateway intent is created for SaaS subscriptions.
3. **Financial Invariants & Tax Architecture**:
   - Money is strictly represented in integer minor units (Saudi Halalas, $1\text{ SAR} = 100\text{ Halalas}$).
   - The 5% platform service fee on paid tickets is hardcoded in `createOrderWithReservation`, rather than dynamically resolved from platform settings.
   - The 15% Saudi VAT on the platform fee is computed in the organizer Command Center analytics, but is **not collected from the buyer at checkout**.
   - SaaS pricing VAT treatment, organizer ticket tax pass-through, and payout mechanisms remain **POLICY_PENDING**.
4. **Environment & Provider Reality**:
   - Moyasar adapter (`MoyasarPaymentProvider`) is written and unit-tested with mocked responses. In production, unconfigured credentials safely fail closed (`503 SERVICE_UNAVAILABLE`).
   - Webhook replay deduplication relies on an **in-memory Set** (`globalProcessedWebhookEvents`) rather than a durable database table.
   - All 390 passing unit tests in `vitest` executed against the in-memory fallback store (`memoryStore`) due to the absence of a running local PostgreSQL server.

> [!CAUTION]
> **PHASE LOCK ENFORCEMENT**:
> Phase 15 remains **PARTIAL PASS — NOT CLOSED**. Real multi-connection PostgreSQL concurrency certification remains **BLOCKED / NOT VERIFIED**. Phase 16 is **STRICTLY LOCKED**. No application code, Prisma schema, or migrations may be modified during this audit.

---

## 2. Capability-by-Capability Implementation Matrix

Each capability is classified strictly using the required classification taxonomy:
- **`VERIFIED IMPLEMENTED`**: Executable behavior proven in application code and passing automated tests.
- **`PARTIALLY IMPLEMENTED`**: Present in code or schema, but incomplete, diverging from requirements, or relying on non-durable fallbacks.
- **`NOT IMPLEMENTED`**: Completely absent from application code, API routes, and database schema.
- **`NOT VERIFIED`**: Implemented in code, but blocked from verification due to missing external environments (e.g. real PostgreSQL server, live provider sandbox).
- **`BLOCKED BY PROVIDER OR OWNER DECISION`**: Awaiting external business registration, merchant account approval, live API keys, or commercial policy decisions.

Verification dimensions are strictly separated:
- **`[Code]`**: Code-level verification in repository source.
- **`[Test DB]`**: Integration testing with a real isolated PostgreSQL database.
- **`[Sandbox]`**: External provider sandbox verification.
- **`[Production]`**: Live production readiness.

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ PHASE 16 COMMERCE & MONETIZATION CAPABILITY MATRIX                                                                     │
├────────────────────────────────────────┬───────────────────────┬────────┬───────────┬───────────┬────────────┬─────────────┤
│ Capability                             │ Status                │ [Code] │ [Test DB] │ [Sandbox] │ [Prod Rdy] │ File Path   │
├────────────────────────────────────────┼───────────────────────┼────────┼───────────┼───────────┼────────────┼─────────────┤
│ B2C Package Catalog (Economy, Basic)   │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ BLOCKED    │ plans.ts    │
│ B2C Package Pricing (Pro 449, Lux 899) │ PARTIALLY IMPLEMENTED │ PASS*  │ UNVERIFIED│ N/A       │ BLOCKED    │ plans.ts    │
│ B2B Package Catalog & Models           │ PARTIALLY IMPLEMENTED │ PASS*  │ UNVERIFIED│ N/A       │ BLOCKED    │ plans.ts    │
│ Pricing Page UI (/pricing)             │ VERIFIED IMPLEMENTED  │ PASS   │ N/A       │ N/A       │ READY      │ pricing/page│
│ SaaS Plan Self-Service Checkout        │ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ SaaS Subscription Payment Webhooks     │ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ Manual Admin Plan Assignment           │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ admin/sub   │
│ Subscription Lifecycle (Renewal/Dunning│ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ Feature Entitlement: MAX_EVENTS        │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ services.ts │
│ Feature Entitlement: PAID_TICKETS      │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ orders/route│
│ Feature Entitlement: PREMIUM_TEMPLATES │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ invite/route│
│ Other Entitlements (Guests, WA, SMS)   │ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ Ticket Tier Creation (SAR halalas)     │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ services.ts │
│ 15-Min Ticket Inventory Reservation    │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ services.ts │
│ Public Paid Ticket Checkout Initiation │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ orders/route│
│ Moyasar Payment Adapter (Invoices)     │ PARTIALLY IMPLEMENTED │ PASS   │ UNVERIFIED│ NOT VERIF.│ BLOCKED    │ moyasar.ts  │
│ Moyasar UI Redirect Handling           │ NOT IMPLEMENTED       │ NONE   │ N/A       │ N/A       │ NONE       │ e/[slug]    │
│ Verified Payment & E-Ticket Issuance   │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ services.ts │
│ Refund Revocation of Credentials       │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ services.ts │
│ Payment Webhook Secret Verification    │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ NOT VERIF.│ BLOCKED    │ webhook/pmt │
│ Durable Webhook Deduplication Ledger   │ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ Automated Payment Reconciliation Cron  │ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ ZATCA E-Invoicing / Tax Receipts       │ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ Event Commerce Reporting Telemetry     │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ services.ts │
│ Admin Platform Financial Reports (CSV) │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ reports/rt  │
│ Organizer Payouts & IBAN Banking Engine│ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ AI Credit Wallet Atomic Deductions     │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ services.ts │
│ AI Credit Auto-Grant on Plan Purchase  │ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ AI Usage Hard Cost Caps & Monthly Quota│ NOT IMPLEMENTED       │ NONE   │ NONE      │ NONE      │ NONE       │ N/A         │
│ Financial Multi-Tenant Isolation       │ VERIFIED IMPLEMENTED  │ PASS   │ UNVERIFIED│ N/A       │ READY      │ schema/auth │
└────────────────────────────────────────┴───────────────────────┴────────┴───────────┴───────────┴────────────┴─────────────┘
```
*\* Note on PASS\*: Code implementation is functional, but catalog price constants diverge from user prompt requirements.*

---

## 3. Critical Payment and Financial Invariant Findings

### Invariant 1: No paid ticket is issued before verified payment
- **Classification**: **VERIFIED IMPLEMENTED** (Code-level & in-memory test)
- **Repository Evidence**: [`packages/database/src/services.ts#L2751-L2836`](file:///packages/database/src/services.ts#L2751-L2836), [`tests/unit/phase4-commerce.test.ts#L217-L246`](file:///tests/unit/phase4-commerce.test.ts#L217-L246).
- **Analysis**: Tickets are created exclusively within `processVerifiedPaymentSuccess` inside a transaction. In staging and production (`NODE_ENV === "production"`), unconfigured payment credentials return `503 SERVICE_UNAVAILABLE` ([`payment/route.ts#L124-L138`](file:///apps/web/src/app/api/v1/orders/[orderReference]/payment/route.ts#L124-L138)) and do not silently issue tickets.

### Invariant 2: Duplicate payment webhooks cannot issue duplicate tickets or duplicate financial entries
- **Classification**: **PARTIALLY IMPLEMENTED**
- **Repository Evidence**: [`packages/database/src/services.ts#L2773-L2782`](file:///packages/database/src/services.ts#L2773-L2782), [`packages/shared/src/moyasar-adapter.ts#L53-L56`](file:///packages/shared/src/moyasar-adapter.ts#L53-L56), [`tests/unit/phase4-commerce.test.ts#L248-L280`](file:///tests/unit/phase4-commerce.test.ts#L248-L280).
- **Analysis**:
  - The database layer checks `if (order.status === "PAID") return { order, tickets, alreadyProcessed: true };`, returning existing tickets without incrementing `soldCount` or creating duplicate `Ticket` rows.
  - **Vulnerability**: Moyasar webhook deduplication in `moyasar-adapter.ts` uses an in-memory `Set` (`const globalProcessedWebhookEvents = new Set<string>();`). In a multi-instance, serverless (Vercel), or containerized environment, memory is not shared across instances. Furthermore, ticket fulfillment lacks database-level serialization (such as row-level locking `SELECT ... FOR UPDATE`, transactional advisory locks `SELECT pg_advisory_xact_lock(...)`, or unique ledger insertion barriers), meaning two simultaneous webhook deliveries across independent instances could race before the order status is updated. A persistent `PaymentWebhookEvent` database ledger and verified database-level concurrency control are required. Passing in-memory tests does not certify multi-instance payment idempotency.

### Invariant 3: Refunds update ticket state and revoke admission credentials
- **Classification**: **VERIFIED IMPLEMENTED** (Code-level & in-memory test)
- **Repository Evidence**: [`packages/database/src/services.ts#L3146-L3215`](file:///packages/database/src/services.ts#L3146-L3215), [`tests/unit/phase10-providers.test.ts#L150-L168`](file:///tests/unit/phase10-providers.test.ts#L150-L168).
- **Analysis**: `processPaymentRefund` executes an atomic transaction that:
  1. Updates tickets: `status = "REFUNDED"`.
  2. Revokes credentials: `status = "REVOKED", revokedAt = now`.
  3. Restores capacity: decrements `soldCount` on `TicketType`.
  4. Records refund payment record with status `CANCELLED`.
  5. Updates order status to `REFUNDED` and records an audit log.
  6. Subsequent admission gate scans immediately reject revoked credentials.

### Invariant 4: Financial transitions are auditable and idempotent
- **Classification**: **PARTIALLY IMPLEMENTED**
- **Repository Evidence**: [`packages/database/src/services.ts#L2848-L2853`](file:///packages/database/src/services.ts#L2848-L2853), [`services.ts#L3207-L3212`](file:///packages/database/src/services.ts#L3207-L3212).
- **Analysis**:
  - Audit logs are recorded for `ORDER_PAID` and `ORDER_REFUNDED`.
  - Transitions check current order status for idempotency.
  - **Gap**: The platform lacks an immutable financial journal ledger (double-entry accounting table or `TransactionLedger`). Balances and revenues are computed by aggregating mutable `orders` and `payments` records.

### Invariant 5: Money is represented in integer minor units
- **Classification**: **VERIFIED IMPLEMENTED**
- **Repository Evidence**: [`packages/database/prisma/schema.prisma#L389`](file:///packages/database/prisma/schema.prisma#L389), [`#L423-L426`](file:///packages/database/prisma/schema.prisma#L423-L426), [`#L452-L453`](file:///packages/database/prisma/schema.prisma#L452-L453), [`#L469`](file:///packages/database/prisma/schema.prisma#L469), [`#L935`](file:///packages/database/prisma/schema.prisma#L935).
- **Analysis**: All monetary values are strictly modeled as integer fields (`priceMinor`, `subtotalMinor`, `platformFeeMinor`, `gatewayFeeMinor`, `totalMinor`, `amountMinor`) representing Saudi Halalas ($1\text{ SAR} = 100\text{ Halalas}$). Zero floating-point money storage exists in the database.

### Invariant 6: SaaS VAT and ticket-platform fees calculated and displayed according to policy
- **Classification**: **PARTIALLY IMPLEMENTED**
- **Repository Evidence**: [`packages/database/src/services.ts#L2426-L2429`](file:///packages/database/src/services.ts#L2426-L2429), [`services.ts#L9603`](file:///packages/database/src/services.ts#L9603).
- **Analysis**:
  - **Platform Fee & Order Formula**: Hardcoded to 5% in `createOrderWithReservation`: `Math.round(subtotalMinor * 0.05)`. The order total formula $\text{totalMinor} = \text{subtotalMinor} + \text{platformFeeMinor} + \text{gatewayFeeMinor}$ assumes $\text{gatewayFeeMinor} = 0$, making a 105.00 SAR total for a 100.00 SAR ticket a conditional example rather than a universal total.
  - **VAT on Platform Fee**: The 15% VAT on the platform fee is computed in the Command Center (`Math.round(platformFeeMinor * 0.15)` = 75 minor / 0.75 SAR for a 5.00 SAR fee). This is an illustrative arithmetic calculation, **not added to `totalMinor` during checkout**, and does not represent a legal tax determination or approved checkout policy.
  - **SaaS VAT**: SaaS package prices in `DEFAULT_PLANS` do not state whether they are inclusive or exclusive of VAT, and no VAT calculation is executed when assigning plans.
  - **Organizer Ticket Tax**: Remains `POLICY_PENDING` (no tax is deducted from or added to the ticket face value).

### Invariant 7: Ticket revenue, platform fees, VAT, refunds, and organizer payouts remain distinct
- **Classification**: **PARTIALLY IMPLEMENTED**
- **Repository Evidence**: [`packages/database/src/services.ts#L9580-L9605`](file:///packages/database/src/services.ts#L9580-L9605), [`services.ts#L3146-L3215`](file:///packages/database/src/services.ts#L3146-L3215).
- **Analysis**:
  - Command center telemetries track `grossRevenueMinor`, `platformFeeMinor`, `vatMinor`, `refundsMinor`, and `netRevenueMinor` separately.
  - **Refund Accounting Separation**:
    - **Inbound vs. Outbound Refund Semantics**: An inbound payment webhook reporting `payment_refunded` informs SHARRIFNA of a refund executed on the provider's side, which `processPaymentRefund` records locally. However, for internal SHARRIFNA actions, `processPaymentRefund` mutates local database records without calling an external gateway refund API. In both cases, a recorded refund in the database is not independent proof of a completed financial refund; actual financial completion requires appropriate provider-side evidence.
    - **Platform Service Fee**: The 5.00 SAR platform fee is included in the recorded or intended full-refund amount in database records, but cannot be claimed to have actually been returned to the buyer unless supported by verified provider-side evidence.
    - **Net Financial Impact**: Payment-provider processing fees and their refundability are `NOT IMPLEMENTED / NOT VERIFIED`. Any financial loss from non-refundable gateway fees is a **hypothetical scenario conditional on an actual refund being executed externally and the provider retaining its processing fee**; it is not a realized loss under the current implementation.
  - **Organizer Settlement Gap**: Organizer payouts do not exist in the database schema. There is no `OrganizerPayout` table, no payout schedule, no reserve account, and no bank account/IBAN storage. Net revenue is a calculated reporting field, not an actionable payout balance.

### Invariant 8: Tenant isolation is enforced across orders, payments, subscriptions, tickets, and reports
- **Classification**: **VERIFIED IMPLEMENTED** (Code-level & in-memory test)
- **Repository Evidence**: [`packages/database/prisma/schema.prisma#L414-L415`](file:///packages/database/prisma/schema.prisma#L414-L415), [`apps/web/src/app/api/v1/events/[id]/commerce-metrics/route.ts#L31-L42`](file:///apps/web/src/app/api/v1/events/[id]/commerce-metrics/route.ts#L31-L42), [`tests/unit/rbac-events.test.ts`](file:///tests/unit/rbac-events.test.ts).
- **Analysis**: Every order and subscription is explicitly bound to `organizationId` and `eventId`. Route handlers enforce `requireEventAccess` and `requirePlatformAdmin`. Cross-organization data queries are structurally blocked.

### Invariant 9: Ambiguous provider outcomes do not silently create inconsistent financial state
- **Classification**: **PARTIALLY IMPLEMENTED**
- **Repository Evidence**: [`packages/shared/src/moyasar-adapter.ts#L139-L170`](file:///packages/shared/src/moyasar-adapter.ts#L139-L170), [`apps/web/src/app/api/v1/orders/[orderReference]/payment/route.ts#L116-L122`](file:///apps/web/src/app/api/v1/orders/[orderReference]/payment/route.ts#L116-L122).
- **Analysis**:
  - Moyasar calls use an `AbortSignal.timeout(10000)` and a circuit breaker. Network timeouts return HTTP 502/503 without marking the order as paid.
  - Unknown webhook events are safely acknowledged (`isUnknownEvent: true`) without changing order state.
  - **Gap**: If a customer completes payment on Moyasar's hosted page but the webhook fails or is delayed past the 15-minute order reservation window, the order will be marked `EXPIRED` by the lazy expiration engine. The system lacks an automated background reconciliation job to query Moyasar (`fetchAuthoritativePayment`) for pending orders before expiring them.

---

## 4. Missing Functionality and Technical Dependencies

### 4.1 Missing Monetization Capabilities
1. **SaaS Self-Service Checkout**:
   - No route or UI to initiate payment for an organization subscription (B2C or B2B).
   - No webhook handler to activate subscriptions upon successful gateway payment.
2. **Recurring Billing & Subscription Engine**:
   - No recurring payment tokenization (Moyasar tokenization / Apple Pay recurring credentials).
   - No subscription billing scheduler (cron) for monthly/annual renewals.
   - No dunning management or automated grace period handling for failed subscription charges.
3. **ZATCA-Compliant Electronic Invoicing**:
   - No electronic tax invoice generation (Phase 2 ZATCA XML / QR code format with cryptographic stamp).
   - No sequential invoice numbering or downloadable VAT receipt for ticket buyers or SaaS subscribers.
4. **Organizer Bank Details & Payout Engine**:
   - No IBAN capture, Saudi bank name resolution, or SAR account validation.
   - No payout ledger, payout request workflow, or automated bank transfer file generation.
5. **Durable Webhook Event Ledger**:
   - `globalProcessedWebhookEvents` is in-memory only. An atomic database table (`payment_webhook_events`) with unique constraints on `(provider, eventId)` is needed.
6. **Payment Reconciliation Worker**:
   - No scheduled task to poll the payment provider for unconfirmed orders near their expiration cutoff.
7. **Deferred Code-Review Finding — Potential Refund Fallback Issue**:
   - `params.refundAmountMinor || order.totalMinor` in `packages/database/src/services.ts#L3195` and `apps/web/src/app/api/v1/webhooks/payments/[provider]/route.ts#L98` uses JavaScript logical OR (`||`).
   - If `0` is passed (e.g. for a zero-value cancellation or gateway payload with `amount: 0`), JavaScript evaluates `0` as falsy and silently falls back to `order.totalMinor`.
   - Upstream validation does not prevent this. Furthermore, `processPaymentRefund` unconditionally revokes all tickets and credentials regardless of whether a partial refund was intended.
   - Retained as a deferred code-review hardening item for Phase 16 implementation.

### 4.2 Technical Dependencies
- **Dedicated PostgreSQL Database**: Multi-connection concurrency tests for ticket sales, advisory locks, and check constraints require a running PostgreSQL instance.
- **Moyasar Sandbox Account**: Webhook signature verification, invoice creation, and card tokenization require official Moyasar test credentials (`pk_test_...`, `sk_test_...`, and webhook shared secret).
- **Background Cron Infrastructure**: Scheduled execution for order reconciliation, reservation cleanup, and subscription renewals requires an Upstash QStash, BullMQ, or Vercel Cron configuration.

---

## 5. Proposed Implementation Sequence (Phase 16 Plan)

Implementation must proceed in strict sequential stages once Phase 15 is closed and Phase 16 is unlocked:

```mermaid
flowchart TD
    M1["Stage 1: Catalog & Tax Policy Alignment\n- Correct package prices\n- Configure platform fee & VAT"] --> M2["Stage 2: Durable Webhook & Idempotency Ledger\n- Prisma migration for webhook ledger\n- Concurrency control on payment processing"]
    M2 --> M3["Stage 3: SaaS Subscription Checkout\n- Organization checkout session\n- Subscription webhook fulfillment"]
    M3 --> M4["Stage 4: Automated Reconciliation & Dunning\n- Background payment sync\n- Order expiration guard"]
    M4 --> M5["Stage 5: Organizer Payouts & Invoicing\n- IBAN validation & payout ledger\n- PDF tax invoices & receipts"]
    M5 --> M6["Stage 6: Multi-Connection Concurrency Certification\n- PostgreSQL integration suite\n- Provider sandbox verification"]
```

### Stage 1: Catalog & Tax Policy Alignment
- Align `DEFAULT_PLANS` in `packages/shared/src/plans.ts` with approved pricing:
  - B2C Pro: 449 SAR (`44900` minor)
  - B2C Luxury: 899 SAR (`89900` minor)
  - B2B Starter: 499 SAR (`49900` minor, Per-Event option)
  - B2B Pro: 3,499 SAR (`349900` minor)
- Make platform service fee configurable via `PlatformSetting` (`TICKET_PLATFORM_FEE_PERCENT`, default `5`).
- Ensure 15% VAT on the platform fee is explicitly itemized and billed at checkout.
- *Acceptance Criteria*: Unit tests verify exact halala math for all 8 packages and ticket orders.

### Stage 2: Durable Webhook Ledger & Concurrency Hardening
- Add `PaymentWebhookEvent` table to `schema.prisma` with unique constraint on `(provider, eventId)`.
- Replace in-memory `Set` in `moyasar-adapter.ts` with atomic database insertion.
- Enforce database-level concurrency serialization on `processVerifiedPaymentSuccess` scoped to `orderId` (using row-level locking `SELECT ... FOR UPDATE`, transactional advisory locks `SELECT pg_advisory_xact_lock(...)`, or unique ledger constraint insertion) to eliminate multi-instance fulfillment race conditions.
- *Acceptance Criteria*: Simulated concurrent duplicate webhooks over independent database connections result in exactly one processing pass and one idempotent response. Passing in-memory tests does not certify multi-instance payment idempotency.

### Stage 3: SaaS Subscription Self-Service Checkout
- Create `POST /api/v1/organizations/:id/checkout/subscription` to initiate Moyasar invoice session for plans.
- Update `/pricing` button to trigger checkout flow for authenticated organization owners.
- Expand webhook handler `/api/v1/webhooks/payments/:provider` to handle subscription payment events (`invoice_paid`) and automatically activate `OrganizationSubscription`.
- *Acceptance Criteria*: Organization owner can select a plan, complete payment, and immediately receive updated feature entitlements.

### Stage 4: Automated Reconciliation & Expiration Guard
- Implement `reconcilePendingPayments()` service: queries Moyasar API for orders in `PENDING` state before expiring them.
- Ensure expired reservations are only released if the payment provider confirms no successful charge took place.
- *Acceptance Criteria*: Orders with delayed webhooks are reconciled to `PAID` rather than prematurely cancelled.

### Stage 5: Organizer Payouts & Invoicing Architecture
- Model `OrganizerBankAccount` (IBAN, Saudi bank code, national ID / CR) and `OrganizerPayout` in Prisma schema.
- Implement ZATCA-compliant electronic tax invoice generation for ticket buyers and SaaS plan subscribers.
- Provide CSV/Excel export for organizer financial settlements.
- *Acceptance Criteria*: Payout ledger records net amounts with complete audit trail; VAT invoices generate deterministic serial numbers.

### Stage 6: Multi-Connection Integration & Sandbox Certification
- Run comprehensive integration test suite against disposable PostgreSQL database with multi-client connections.
- Execute end-to-end sandbox test with Moyasar test cards (Mada, Visa, Mastercard, Apple Pay).
- *Acceptance Criteria*: 100% test pass rate across unit, integration, and sandbox suites.

---

## 6. Comprehensive Verification and Test Plan

### 6.1 Unit Test Suite
- **Catalog Math**: Verify minor unit conversions, VAT calculations, and discount math for all B2C and B2B plans.
- **Fee Precision**: Test rounding precision for 5% platform fee and 15% VAT across edge-case totals (e.g. 1 halala increments).
- **Entitlement Logic**: Expand unit tests in `phase8-plans-entitlements.test.ts` to test all 11 entitlement keys.

### 6.2 Database Integration Test Suite (Isolated PostgreSQL)
- **Ticket Reservation Concurrency**: Run 50 concurrent requests competing for the last 5 seats on a real PostgreSQL instance using `DATABASE_URL`.
- **Payment Fulfillment Race**: Fire 2 concurrent `processVerifiedPaymentSuccess` calls using separate database connections to confirm database-level serialization and zero duplicate ticket issuance.
- **Refund Invalidation**: Confirm atomic revocation of tickets and credentials under transaction isolation.

### 6.3 Webhook Replay & Security Test Suite
- **Signature Verification**: Verify timing-safe rejection of forged, tampered, or missing `x-moyasar-secret` headers.
- **Replay Attack**: Deliver identical webhook payload 10 times consecutively; confirm exactly 1 database write and 9 idempotent responses.
- **Test Webhook in Production**: Verify that webhooks with `live = false` are strictly rejected when `NODE_ENV === "production"`.

### 6.4 Financial Reconciliation Test Suite
- **Ledger Invariant Verification**: Confirm $\text{Gross Revenue} = \text{Subtotal} + \text{Platform Fee} + \text{VAT} + \text{Gateway Fee}$.
- **Net Payout Verification**: Confirm $\text{Organizer Net} = \text{Ticket Subtotal} - \text{Refunds}$.
- **Orphan Payment Detection**: Test reconciliation worker behavior when webhook is dropped.

---

## 7. Lifecycle Dependencies & Sequencing

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ LIFECYCLE DEPENDENCY PROGRESSION                                                       │
├────────────────────────────┬───────────────────────────────────────────────────────────┤
│ Milestone                  │ Status & Prerequisite Gate                                │
├────────────────────────────┼───────────────────────────────────────────────────────────┤
│ Phase 15 Closure           │ MUST complete real PostgreSQL concurrency certification.  │
│ Phase 16 Commerce Plan     │ Current step: pre-flight audit & planning completed.       │
│ Phase 16 Implementation    │ LOCKED until Phase 15 passes and owner approves plan.      │
│ Phase 17 Owner Onboarding  │ Requires commercial registration (CR), TIN, and Moyasar.   │
│ Phase 18 Production UAT    │ End-to-end live transaction validation (1.00 SAR drill).   │
└────────────────────────────┴───────────────────────────────────────────────────────────┘
```

1. **Phase 15 Prerequisite**: Phase 16 implementation cannot begin until Phase 15 achieves formal **PASS** (requiring multi-connection PostgreSQL concurrency verification).
2. **Phase 17 Dependency**: Live payment processing requires the business owner to complete KYC onboarding with Moyasar as detailed in [`OWNER_ONBOARDING_AND_LIVE_CREDENTIALS.md`](file:///docs/runbooks/OWNER_ONBOARDING_AND_LIVE_CREDENTIALS.md).
3. **Phase 18 Dependency**: Production Go-Live requires the 10-step UAT execution runbook detailed in [`PRODUCTION_UAT_EXECUTION.md`](file:///docs/runbooks/PRODUCTION_UAT_EXECUTION.md), including a controlled 1.00 SAR live test transaction.

---

## 8. Provider & Owner Dependencies (No Credentials Requested)

The technical implementation can be completed using mock providers and sandbox environments, but live commercial operations require:

| External Entity | Operational Dependency | Documentation Reference |
| :--- | :--- | :--- |
| **Project Owner** | Commercial Registration (CR / سجل تجاري) & Tax Number (TIN) | Ministry of Commerce / ZATCA |
| **Project Owner** | Corporate Bank Account IBAN in SAR currency | Saudi Commercial Bank |
| **Moyasar Gateway** | Live Merchant Account activation & Webhook registration | Moyasar Merchant Portal |
| **ZATCA (Fatoora)** | E-Invoicing cryptographic compliance approval | ZATCA Developer Portal |
| **Cloud Hosting** | Production domain DNS delegation & SSL certificates | Cloudflare / Vercel DNS |

*(Note: No credentials, API tokens, or secrets are requested or exposed in this document).*

---

## 9. Unresolved Commercial & Policy Decisions

The following policy questions require explicit written decisions from the owner and client before implementation:

| Ref | Policy Domain | Current Repository State | Pending Decision Required |
| :---: | :--- | :--- | :--- |
| **P1** | **B2C Package Pricing** | Code has 399 SAR & 799 SAR | Ratify 449 SAR (Pro) and 899 SAR (Luxury) or retain existing code prices. |
| **P2** | **B2B Billing Model** | Code defaults to Monthly | Confirm whether Starter (499 SAR) and Business (1,499 SAR) are Per-Event passes or Monthly subscriptions. |
| **P3** | **SaaS VAT Inclusivity** | Documented without VAT tag | Decide whether SaaS package prices are VAT-inclusive or if 15% VAT is added on top at checkout. |
| **P4** | **Organizer Ticket Tax** | `POLICY_PENDING` | Decide whether organizers are responsible for their own ticket VAT, or if SHARRIFNA must collect and remit ticket VAT. |
| **P5** | **Platform Fee Model** | 5% hardcoded service fee | Confirm if 5% platform fee is deducted from organizer payout or added on top to ticket buyer total. |
| **P6** | **Payout Schedule & Terms** | No payout engine exists | Define payout release frequency (T+3 post-event, weekly, or manual organizer withdrawal). |
| **P7** | **Refund Policy & Fee Clawback**| Refunds return 100% face value | Decide whether platform service fees (5%) are non-refundable upon customer-initiated ticket cancellation. |

---

## 10. Engineering Estimates

In accordance with strict audit rules, all speculative sprint counts, calendar day projections, and cost figures are excluded.

- **Stage 1 (Catalog & Tax Alignment)**: `NOT ESTIMATED`
- **Stage 2 (Webhook Ledger & Concurrency Serialization)**: `NOT ESTIMATED`
- **Stage 3 (SaaS Subscription Checkout)**: `NOT ESTIMATED`
- **Stage 4 (Reconciliation & Dunning Crons)**: `NOT ESTIMATED`
- **Stage 5 (Organizer Payouts & Invoicing)**: `NOT ESTIMATED`
- **Stage 6 (Integration & Sandbox Certification)**: `NOT ESTIMATED`

*All implementation timelines and engineering budgets require formal scoped estimation after policy decisions P1–P7 are resolved in writing.*

---

## 11. Risks and Explicit Go/No-Go Conditions

### Critical Risks:
1. **Financial Inconsistency Risk**: Concurrent webhooks across serverless instances could result in duplicate fulfillment without verified database-level concurrency controls and a durable webhook ledger. Passing in-memory tests does not certify multi-instance payment idempotency.
2. **Tax Non-Compliance Risk**: Operating ticket sales without clear ZATCA-compliant invoicing or unresolved ticket tax liability poses regulatory risk under Saudi tax law.
3. **Premature Cancellation Risk**: Network timeouts during webhook transmission could cause orders to expire while funds were debited from the customer's bank.

### Explicit Go / No-Go Gate Conditions:

```
================================================================================
PHASE 16 GO / NO-GO GATE CONDITIONS
================================================================================
1. [NO-GO] Phase 15 remains PARTIAL PASS. Real PostgreSQL concurrency certification
   must be completed before Phase 16 code changes commence.
2. [NO-GO] Policy Decisions P1–P7 must be ratified in writing by the owner.
3. [NO-GO] No live payment credentials may be injected until sandbox testing passes.
4. [GO CONDITION] Disposable PostgreSQL database available for integration tests.
5. [GO CONDITION] Written owner approval of Phase 16 Implementation Plan.
================================================================================
```

---

## 12. Audit Verdict

```
================================================================================
CURRENT PHASE STATUS VERDICT:
Phase 15:                         PARTIAL PASS — NOT CLOSED
Phase 16:                         STRICTLY LOCKED — AUDIT & PLANNING ONLY
PostgreSQL Concurrency Gate:      BLOCKED / NOT VERIFIED
Contractual Scope Status:         UNVERIFIED
================================================================================
```
