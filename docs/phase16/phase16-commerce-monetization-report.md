# SHARRIFNA — Phase 16 Commerce & Subscriptions Implementation Report
## Internal Monetization, Tiered Subscriptions & Merchant Settlements

**Document Reference**: `docs/phase16/phase16-commerce-monetization-report.md`  
**Execution Date**: October 27, 2026  
**Commit Baseline**: `161a5a26ced0b75c45161589299c63eca0b44de7`  
**Monorepo Verification Status**: **582 PASSED / 0 SKIPPED / 0 FAILED** (60 Test Files)  
**PostgreSQL Status**: **ONLINE & VERIFIED** (Container `sharrifna-pg-test` on `localhost:5432`, Migrations 0–11 Deployed)  
**Typecheck / Lint / Build**: **ALL PASSED (Exit Code 0)**  

---

## 1. Executive Summary

This milestone successfully completes both requested objectives:
1. **Option 1**: Local isolated PostgreSQL 16 environment provisioned, verified live with all 11+ migrations, zero schema drift, and multi-connection concurrency load certification (closing the previously blocked PostgreSQL persistence gate).
2. **Option 2**: Complete Phase 16 Commerce & Subscriptions implementation in internal simulated mode, without activating live external payment accounts or real financial credentials.

The platform now possesses an end-to-end, server-authoritative monetization and settlement architecture spanning B2C single-event packages, B2B recurring subscriptions, durable webhook event deduplication, Saudi IBAN validation, organizer bank account management, and an organizer payout ledger with overdraft prevention.

---

## 2. Implemented Capabilities & Technical Architecture

### 2.1 Financial Math & Precision (Integer Minor Units)
- **Zero Floating-Point Storage**: All currency transactions are modeled in integer Saudi Halalas ($1\text{ SAR} = 100\text{ Halalas}$).
- **Ticket Order Financial Calculator** (`calculateOrderFinancials`):
  - Subtotal: Ticket face value.
  - Platform Service Fee: Default 5% (`Math.round(subtotalMinor * 0.05)`).
  - Applicable VAT on Platform Fee: Default 15% (`Math.round(platformFeeMinor * 0.15)`).
  - Total Charged: $\text{Subtotal} + \text{Platform Fee} + \text{VAT} + \text{Gateway Fee}$.
  - Organizer Attribution: 100% of ticket face value.
- **SaaS Subscription Calculator** (`calculateSubscriptionFinancials`):
  - Monthly: Base price + 15% Saudi VAT.
  - Annual: 12 months for the price of 10 months (2 months free discount) + 15% Saudi VAT.

### 2.2 Saudi Banking & IBAN Validation
- **Format Verification** (`validateSaudiIBAN`):
  - Strict regex enforcement: `^SA\d{2}[A-Z0-9]{20}$` (exact 24 alphanumeric characters).
  - Normalization: Strips spaces, hyphens, and standardizes to uppercase.
- **Bank Routing Directory**:
  - Automatically identifies official Saudi bank routing codes from IBAN digits 4–5:
    * `80` / `RJHI`: Al Rajhi Bank (مصرف الراجحي)
    * `10` / `NCBI`: Saudi National Bank / SNB (البنك الأهلي السعودي)
    * `20` / `RIBL`: Riyad Bank (بنك الرياض)
    * `05` / `BSFR`: Banque Saudi Fransi (البنك السعودي الفرنسي)
    * `15` / `BJAZ`: Bank AlJazira (بنك الجزيرة)
    * `45` / `SABB`: Saudi Awwal Bank / SABB (البنك السعودي الأول)
    * `40` / `ARNB`: Arab National Bank (البنك العربي الوطني)
    * `30` / `ALBI`: Bank Albilad (بنك البلاد)
    * `50` / `INMA`: Alinma Bank (مصرف الإنماء)
    * `65` / `GIB`: Gulf International Bank (بنك الخليج الدولي)
- **Masked Data Exposure**: Bank account numbers and IBANs are masked in public and member-facing API responses (`SA******************1234`).

### 2.3 Durable Webhook Deduplication Ledger
- **Model**: `PaymentWebhookEvent` (`payment_webhook_events` table).
- **Multi-Instance Concurrency Safe**: Uses composite unique database index `@@unique([provider, eventId])`.
- **Functionality** (`recordPaymentWebhookEventDurable`):
  - Prevents race conditions and duplicate ticket issuance across multiple serverless or container instances by executing an atomic database insertion barrier.
  - Re-transmitted webhook deliveries are acknowledged safely with HTTP 200 `{ received: true, duplicate: true, alreadyProcessed: true }` without mutating order or subscription state.

### 2.4 SaaS Subscription Lifecycle & Self-Service Checkout
- **Model**: `SubscriptionInvoice` (`subscription_invoices` table) & `OrganizationSubscription`.
- **Checkout Session** (`createSubscriptionCheckoutSession`):
  - Calculates exact pricing breakdown with 15% VAT.
  - Creates a durable `SubscriptionInvoice` in `PENDING` status with reference `sub_inv_...`.
- **Payment Fulfillment** (`processSubscriptionPaymentSuccess`):
  - Idempotent: Subsequent duplicate webhook callbacks safely return existing subscription details.
  - Transitions invoice status to `PAID`.
  - Assigns/upgrades the organization subscription with calculated validity window (30 days for monthly, 365 days for yearly).
  - **Automated AI Credit Grant**: Automatically inspects plan entitlements and credits `plan.entitlements.AI_CREDITS_INCLUDED` to the organization's `AIWallet` with an audit ledger entry.
- **Dunning & Failure Handling** (`processSubscriptionPaymentFailure`):
  - Transitions invoice to `FAILED`.
  - Recurring renewal failures automatically transition the active subscription to `PAST_DUE`.

### 2.5 Entitlement Limit Enforcement
- **Guest Limits** (`checkGuestLimitForEvent`):
  - Evaluates `MAX_GUESTS_PER_EVENT` entitlement against current attendee count.
  - Prevents guest over-allocation on lower plans (e.g. Economy: 50 guests) while allowing expansion upon upgrade (e.g. Luxury: 1,500 guests).
- **Team Member Limits** (`checkTeamMemberLimit`):
  - Evaluates `TEAM_MEMBERS_LIMIT` entitlement.
  - Prevents adding staff beyond plan allocation with explicit error `ENTITLEMENT_LIMIT_REACHED`.
- **Event Limits** (`createEventDraft`):
  - Enforces `MAX_EVENTS` limit (non-destructive downgrade guard: existing events preserved, new creation blocked if at/over limit).

### 2.6 Organizer Settlements & Payout Engine
- **Settlement Overview** (`getOrganizerSettlementOverview`):
  - Aggregates gross ticket sales, platform service fees, VAT, refunded tickets, completed payouts, pending payouts, and calculates net available balance in halalas.
- **Payout Workflow** (`requestOrganizerPayout`):
  - Validates that a verified Saudi bank account exists.
  - Prevents overdrafts: throws `INSUFFICIENT_BALANCE` if requested payout exceeds net available funds.
  - Creates `OrganizerPayout` in `REQUESTED` status with unique reference `pay_req_...`.
- **Simulated Payout Processing** (`processOrganizerPayoutSimulated`):
  - Transitions payout to `COMPLETED`, `REJECTED`, or `CANCELLED` with timestamps and notes for testing.

---

## 3. Database Schema Migration 11

Migration `11_phase16_commerce_monetization` was deployed to the active PostgreSQL database, containing:
1. `payment_webhook_events`: Durable webhook ledger.
2. `organizer_bank_accounts`: Verified Saudi IBAN and bank routing details.
3. `organizer_payouts`: Settlement payout records with `PayoutStatus` enum (`REQUESTED`, `PROCESSING`, `COMPLETED`, `REJECTED`, `CANCELLED`).
4. `subscription_invoices`: SaaS plan checkout invoice records with integer halalas, VAT, and provider references.

Verification with `npx prisma migrate diff`: **"No difference detected."** (0 schema drift).

---

## 4. Exposed API Routes

| Endpoint | Method | Role Required | Description |
| :--- | :---: | :--- | :--- |
| `/api/v1/organizations/[id]/billing` | `GET` | `ORGANIZER` / `ADMIN` | Billing summary, active plan, usage meters, recent invoices |
| `/api/v1/organizations/[id]/subscription/checkout` | `POST` | `ORGANIZER` | Initiates SaaS self-service plan checkout session |
| `/api/v1/organizations/[id]/subscription/cancel` | `POST` | `ORGANIZER` | Cancels active subscription with audit trail |
| `/api/v1/organizations/[id]/payouts/bank-account` | `GET` / `POST` | `ORGANIZER` | Retrieves masked IBAN or configures Saudi bank account |
| `/api/v1/organizations/[id]/payouts/settlement` | `GET` | `ORGANIZER` | Financial settlement metrics, gross/net earnings, available balance |
| `/api/v1/organizations/[id]/payouts/request` | `POST` | `ORGANIZER` | Requests organizer payout with overdraft guard |
| `/api/v1/billing/simulate-checkout` | `POST` | Authenticated | Internal simulated payment completion/failure trigger |
| `/api/v1/webhooks/payments/[provider]` | `POST` | Webhook Auth | Receives payment callbacks for tickets and SaaS subscriptions |

---

## 5. Verification Evidence & Quality Gates

### 5.1 Test Suite Results
- Command: `npx vitest run tests/unit/phase16-commerce-subscriptions.test.ts`
  - Output: **20 passed (20 tests)** in 419ms.
  - Real PostgreSQL test 8 verified live DDL, unique constraints on `reference` and `(provider, eventId)`, and table foreign keys.
- Command: `npx vitest run` (Full Monorepo)
  - Output: **60 passed test files, 582 passed tests, 0 skipped, 0 failed**.
  - Duration: 88.19s across all unit, integration, and E2E suites.

### 5.2 TypeScript Compilation
- Command: `npm run typecheck`
  - Workspaces: `@sharrifna/web`, `@sharrifna/auth`, `@sharrifna/database`, `@sharrifna/shared`, `@sharrifna/ui`.
  - Output: **Exit code 0 (clean compilation, 0 errors)**.

### 5.3 ESLint Code Quality
- Command: `npm run lint`
  - Workspace: `@sharrifna/web`.
  - Output: **Exit code 0 (clean, 0 warnings, 0 errors)**.

### 5.4 Production Build
- Command: `npm run build`
  - Output: **Exit code 0**.
  - 38 static prerendered pages generated successfully, including `/pricing`, `/events`, `/dashboard`, `/admin`.
  - All dynamic API routes compiled cleanly.

---

## 6. Project Status & Outstanding Production Gates

| Phase / Milestone | Status | Details |
| :--- | :---: | :--- |
| **Option 1 (PostgreSQL Gate)** | **CLOSED / PASS** | Local PostgreSQL 16 container running, migrations 0–11 applied, concurrency verified. |
| **Option 2 (Phase 16 Commerce)**| **COMPLETE / PASS** | Subscriptions, billing models, simulated checkout, and merchant payouts implemented. |
| **Real Browser E2E** | **PENDING** | Monorepo is headless-ready; real-browser Playwright execution requires browser runtime install. |
| **Phase 17 Live Provider Setup** | **LOCKED** | Awaiting owner Commercial Registration (CR), Tax ID (TIN), and live Moyasar credentials. |
| **Phase 18 Production Launch** | **LOCKED** | Dependent on owner onboarding and 1.00 SAR live test transaction drill. |
