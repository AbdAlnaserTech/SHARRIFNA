# SHARRIFNA — Phase 16 Owner Decision Register
## Commercial & Monetization Policy Register

**Document Reference**: `docs/phase16/phase16-owner-decision-register.md`  
**Review Date**: October 25, 2026  
**Audited Commit Hash**: `161a5a26ced0b75c45161589299c63eca0b44de7` (`161a5a2`)  
**Audited Branch**: `main`  
**Phase 15 Status**: **PARTIAL PASS — NOT CLOSED**  
**Phase 16 Status**: **STRICTLY LOCKED — PREPARATION ONLY (NO IMPLEMENTATION)**  
**PostgreSQL Concurrency Certification**: **BLOCKED / NOT VERIFIED** (In-memory fallback tests do not certify multi-instance database concurrency)  
**Contractual Scope Status**: **UNVERIFIED** (No signed contract PDF/DOCX or written client change orders exist in accessible repository files)  

---

## 1. Executive Summary & Purpose

This decision register provides the authoritative, evidence-based reference for commercial, tax, financial, and pricing policies requiring formal resolution by the SHARRIFNA project owner and client prior to commencing Phase 16 implementation.

### Operational Boundaries & Ground Rules:
- **Phase 15 Prerequisite**: Phase 15 remains at **PARTIAL PASS — NOT CLOSED** due to the unexecuted PostgreSQL multi-connection concurrency test suite. Phase 16 implementation is **STRICTLY LOCKED**.
- **Decision Neutrality**: This document does **not** choose options on the owner's behalf. All options are presented neutrally with their documented evidence, existing code behavior, and downstream consequences. Proposed commercial terms and schedules are labeled as **illustrative and unapproved**.
- **Separation of Technical Facts from Legal/Tax Questions**: Engineering facts establish what is demonstrably present or absent in code. Whether specific tax obligations or ZATCA electronic invoicing rules legally apply to this business model is **not established** by this technical audit and requires formal professional tax counsel review.
- **Verification Integrity**: Passing monorepo tests (390 passed in `vitest`) ran against an in-memory fallback store (`memoryStore`). Passing in-memory tests do **not** certify multi-instance payment idempotency, database-level serialization, or real financial safety.

---

## 2. Master Decision Register Summary

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ PHASE 16 OWNER DECISION REGISTER                                                                                       │
├─────┬───────────────────────────────┬──────────────────────┬──────────────────────┬────────────────────────────────────┤
│ ID  │ Decision Topic                │ Current Code State   │ Intended Requirement │ Status                             │
├─────┼───────────────────────────────┼──────────────────────┼──────────────────────┼────────────────────────────────────┤
│ P1  │ B2C Package Pricing & Display │ Pro: 399, Lux: 799   │ Pro: 449, Lux: 899   │ PENDING OWNER DECISION             │
│ P2  │ B2B Billing Model & Frequency │ Monthly subscriptions│ Per-event vs Monthly │ PENDING OWNER DECISION             │
│ P3  │ SaaS VAT Treatment            │ Raw price (no tax)   │ 15% VAT Inclusivity  │ PENDING PROFESSIONAL REVIEW        │
│ P4  │ Ticket Sales Tax Treatment    │ No tax collected     │ POLICY_PENDING       │ PENDING PROFESSIONAL REVIEW        │
│ P5  │ Ticket Platform Service Fee   │ 5% buyer-side fee    │ Fee & VAT assignment │ PENDING OWNER DECISION             │
│ P6  │ Organizer Settlements & Terms │ None (no payout code)│ Settlement policy    │ PENDING OWNER DECISION             │
│ P7  │ Refund Fee Retention Policy   │ 100% total refunded  │ Fee retention policy │ PENDING OWNER DECISION             │
└─────┴───────────────────────────────┴──────────────────────┴──────────────────────┴────────────────────────────────────┘
```

---

## 3. Evidence-Based Financial Walkthrough: Platform Fee, VAT, and Refund Lifecycle

To establish concrete evidentiary truth and avoid ambiguity, the following walkthrough traces a single ticket purchase of **100.00 SAR** (`priceMinor = 10000`) through the actual repository code.

### Conditional Checkout Matrix (Assuming `gatewayFeeMinor = 0`)

The documented order calculation in [`packages/database/src/services.ts#L2427-L2429`](file:///packages/database/src/services.ts#L2427-L2429) is:
$$\text{totalMinor} = \text{subtotalMinor} + \text{platformFeeMinor} + \text{gatewayFeeMinor}$$

Under the current code baseline, `gatewayFeeMinor` is hardcoded to `0`. Consequently, the checkout total of **105.00 SAR** is a **conditional example** reflecting `gatewayFeeMinor = 0`, rather than an immutable universal checkout total for all future payment configurations.

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ CONDITIONAL FINANCIAL WALKTHROUGH: 100.00 SAR TICKET ORDER                                             │
├───────────────────────────────────┬──────────────────────┬──────────────────────┬──────────────────────┤
│ Metric                            │ Actual Code Value    │ Intended Requirement │ Evidence Status      │
├───────────────────────────────────┼──────────────────────┼──────────────────────┼──────────────────────┤
│ 1. Ticket Base Price              │ 100.00 SAR (10000)   │ 100.00 SAR (10000)   │ VERIFIED IN CODE     │
│ 2. Platform Service Fee (5%)      │ 5.00 SAR (500)       │ 5.00 SAR (500)       │ VERIFIED IN CODE     │
│ 3. Gateway Fee (Conditional)      │ 0.00 SAR (0)         │ Configuration dep.   │ CONDITIONAL (0 SAR)  │
│ 4. Total Charged to Buyer         │ 105.00 SAR (10500)   │ 105.00 SAR / 105.75  │ CONDITIONAL TOTAL    │
│ 5. Applicable VAT on Platform Fee │ 0.00 SAR (0)         │ 0.75 SAR (illustr.)  │ DISCREPANCY / GAP    │
│ 6. Amount Attributed to Organizer │ 100.00 SAR (10000)   │ 100.00 SAR (or net)  │ VERIFIED IN CODE     │
│ 7. Recorded Customer Refund       │ 105.00 SAR (10500)   │ Policy dependent     │ RECORDED ONLY (DB)   │
│ 8. Platform Fee in Recorded Refund│ 5.00 SAR (included)  │ Policy dependent     │ RECORDED IN TOTAL    │
│ 9. Provider Fee on Refund         │ NOT IMPLEMENTED      │ Gateway contract dep.│ NOT VERIFIED         │
│ 10. Net Platform Financial Impact │ Conditional risk     │ Net-zero or positive │ HYPOTHETICAL RISK    │
│ 11. Organizer Payout Execution    │ NOT IMPLEMENTED      │ Settlement schedule  │ NOT IMPLEMENTED      │
└───────────────────────────────────┴──────────────────────┴──────────────────────┴──────────────────────┘
```

### Detailed Trace Against Code Implementation

#### 1. Ticket Price
- **Actual Code**: 100.00 SAR (`priceMinor = 10000`). Read directly from the `TicketType` record in [`packages/database/src/services.ts#L2421`](file:///packages/database/src/services.ts#L2421).

#### 2. Platform Service Fee
- **Actual Code**: 5.00 SAR (`platformFeeMinor = 500`). Computed in `createOrderWithReservation` ([`services.ts#L2427`](file:///packages/database/src/services.ts#L2427)) as:
  $$\text{platformFeeMinor} = \text{Math.round}(\text{subtotalMinor} \times 0.05)$$
- **Finding**: Hardcoded to 5% directly in TypeScript logic; not dynamically retrieved from platform configuration or tenant settings.

#### 3. Gateway Fee & Conditional Checkout Total
- **Documented Formula**:
  $$\text{totalMinor} = \text{subtotalMinor} + \text{platformFeeMinor} + \text{gatewayFeeMinor}$$
- **Actual Code**: In [`services.ts#L2428-L2429`](file:///packages/database/src/services.ts#L2428-L2429), `gatewayFeeMinor = 0`, yielding:
  $$\text{totalMinor} = 10000 + 500 + 0 = 10500\text{ minor } (105.00\text{ SAR})$$
- **Conditional Qualification**: The 105.00 SAR total charged to the buyer is strictly **conditional** upon `gatewayFeeMinor = 0`. If payment gateway processing fees or transaction surcharges are dynamically passed through to the buyer in future configurations, `totalMinor` would exceed 105.00 SAR. The code does not establish that `gatewayFeeMinor = 0` applies to every operational configuration.
- **Buyer Charge**: In [`orders/[orderReference]/payment/route.ts#L97`](file:///apps/web/src/app/api/v1/orders/[orderReference]/payment/route.ts#L97), the Moyasar gateway session is initiated for `order.totalMinor` (105.00 SAR). Under existing code, the buyer does **not** pay 105.75 SAR.

#### 4. VAT Arithmetic Clarification
- **Command Center Telemetry**: In `getEventCommandCenterData` ([`services.ts#L9603`](file:///packages/database/src/services.ts#L9603)), `vatMinor` is calculated retroactively as:
  $$\text{vatMinor} = \text{Math.round}(\text{platformFeeMinor} \times 0.15) = 75\text{ minor } (0.75\text{ SAR})$$
- **Strict Arithmetic Definition**: This 0.75 SAR is an **illustrative calculation** based on a 5.00 SAR platform service fee, assuming a 15% VAT rate applies on top of that fee before tax ($5.00 \times 15\% = 0.75\text{ SAR}$).
- **Legal & Policy Boundaries**:
  - This formula must **not** be interpreted as a legal tax determination or an approved checkout policy.
  - In actual checkout execution, VAT is **0.00 SAR (`0` minor)** and is not billed to the buyer or added to `totalMinor`.
  - The legal determination of whether the platform, the organizer, or neither is legally obligated to remit VAT on ticket sales or service fees is **NOT DETERMINED** by technical inspection and remains **PENDING PROFESSIONAL TAX REVIEW**.
  - Whether consumer pricing must be displayed as VAT-inclusive under Saudi regulations, how VAT on service fees is collected, and how tax invoices are generated remain pending written owner approval (Decisions P3, P4, and P5).

#### 5. Amount Attributed to Organizer
- **Actual Code**: In `getEventCommandCenterData` ([`services.ts#L9589-L9604`](file:///packages/database/src/services.ts#L9589-L9604)):
  $$\text{organizerGrossMinor} = \text{subtotalMinor} = 100.00\text{ SAR } (10000)$$
  $$\text{netRevenueMinor} = \text{organizerGrossMinor} - \text{refundsMinor} = 100.00\text{ SAR } (10000)$$
- **Finding**: The organizer is credited with 100% of the ticket face value. The 5.00 SAR platform service fee is not deducted from the organizer's revenue telemetry.
- **Settlement Execution**: **NOT IMPLEMENTED / NOT VERIFIED**. The codebase contains no payout engine, escrow account, or disbursement logic to transfer funds to the organizer.

#### 6. Rigorous Refund Accounting Separation

To evaluate the financial reality of refunds against actual repository code, five separate accounting concepts must be distinguished:

1. **Recorded Refund versus Executed Refund (Inbound vs. Outbound Semantics)**:
   - In `processPaymentRefund` ([`services.ts#L3146-L3215`](file:///packages/database/src/services.ts#L3146-L3215)), `refundAmountMinor` defaults to `order.totalMinor` = **105.00 SAR (`10500` minor)**.
   - The function updates local database records: ticket status transitions to `REFUNDED`, admission credentials are set to `REVOKED`, inventory `soldCount` is decremented, a database `Payment` record with `status: "CANCELLED"` is inserted, and the order status is set to `REFUNDED`.
   - **Crucial Semantic Distinction**:
     - **Inbound Provider Webhook (External Refund Reported)**: When an inbound webhook arrives (`apps/web/src/app/api/v1/webhooks/payments/[provider]/route.ts#L95-L102`) with `eventType === "payment_refunded"` or `status === "REFUNDED"`, the external payment provider is notifying SHARRIFNA of a refund that occurred externally (e.g. processed directly by an operator in the provider's merchant dashboard). In this flow, `processPaymentRefund` synchronizes internal application state with the provider's report. We do **not** claim that no refund occurred merely because `processPaymentRefund` does not call an outbound provider API. However, confirming actual financial completion and attendee receipt of funds requires appropriate provider-side evidence (e.g. gateway transaction logs, payout reports, or bank settlement records).
     - **Outbound Refund (Initiated within SHARRIFNA)**: If an administrative or automated action within SHARRIFNA calls `processPaymentRefund`, the system mutates local database records but does **not** call any external payment provider refund API (neither `fetch(...)` to Moyasar's refund endpoint nor `provider.refund(...)` is invoked). In this flow, calling `processPaymentRefund` alone does not initiate an outbound financial transfer.
     - **Conclusion**: A recorded refund row in SHARRIFNA's database reflects an internal state transition and is **not independent proof of completed financial fund transfer**; actual financial completion requires appropriate provider-side evidence.
2. **Platform Service Fee**:
   - The 5.00 SAR platform service fee is **included in the recorded or intended full-refund amount** in database records (`order.totalMinor` = 105.00 SAR).
   - In an inbound provider refund webhook reporting a full refund, the provider may have returned the entire 105.00 SAR to the buyer, thereby returning the 5.00 SAR platform fee. However, the fee cannot be claimed to have actually been returned to the buyer unless an executed provider refund is verified by provider-side evidence.
   - In terms of local records, the platform records 0.00 SAR retained fee. (Whether the platform should retain this fee under commercial policy is an unresolved owner choice in Decision P7).
3. **Payment-Provider Processing Fees & Refundability**:
   - **NOT IMPLEMENTED / NOT VERIFIED**.
   - Commercial payment gateways typically levy transaction processing fees on initial payments, and merchant terms vary regarding whether those fees are retained or refunded upon cancellation, or whether additional refund processing charges apply.
   - The repository contains no data models, no fee ledger, and no code tracking gateway processing expenses.
   - Furthermore, because no authoritative or dated provider pricing contract is documented in the repository, exact percentages and fixed charges must not be assumed or invented.
4. **Net Financial Impact to Platform**:
   - **HYPOTHETICAL CONDITIONAL RISK / NOT A REALIZED LOSS**.
   - Under the current implementation, because no outbound refund API call is executed and no funds move, the platform has not incurred a realized cash loss.
   - Any financial loss from unrecoverable payment-provider fees is a **hypothetical scenario conditional on an actual refund being executed externally and the payment provider retaining its processing fee**.
   - In that conditional scenario, if an external payment provider retains its processing fee for the initial payment and the platform returns the full 105.00 SAR to the customer without debiting the organizer, the platform would incur a net cash deficit. However, this loss is strictly conditional and unverified in executable code.
5. **Organizer Proceeds & Actual Settlements**:
   - **NOT IMPLEMENTED / NOT VERIFIED**.
   - In Command Center reporting, `netRevenueMinor` decreases back to `0.00 SAR`.
   - However, no automated clawback, settlement ledger, or reserve account exists in executable code. If ticket proceeds had already been disbursed to an organizer prior to a refund, the platform would bear 100% of the unrecovered attendee refund unless manual legal/banking recovery is initiated.

---

## 4. Detailed Decision Records

### Decision P1 — B2C Package Pricing & Display

#### Concise Question
What are the authoritative retail prices for the **Professional** and **Luxury** B2C packages, and how should VAT-inclusive pricing be displayed to consumers?

#### Illustrative Options for Owner Consideration (Unapproved)
* **Option P1-A (Align with Requirement Specification)**:
  - Economy: 49 SAR (`4900` minor)
  - Basic: 149 SAR (`14900` minor)
  - Professional: 449 SAR (`44900` minor)
  - Luxury: 899 SAR (`89900` minor)
  - Explicitly display prices as *"شامل ضريبة القيمة المضافة 15%"* ("Inclusive of 15% VAT") on marketing and checkout surfaces.
* **Option P1-B (Retain Existing Repository Catalog Constants)**:
  - Retain current catalog prices in `DEFAULT_PLANS`: Professional at 399 SAR (`39900` minor) and Luxury at 799 SAR (`79900` minor).
  - Clarify whether these amounts are intended to be net of tax or gross inclusive of VAT.

#### Existing Executable Behavior vs. Documented Business Requirements
- **Existing Executable Behavior**: [`packages/shared/src/plans.ts#L85-L120`](file:///packages/shared/src/plans.ts#L85-L120) seeds `B2C_PRO` at `39900` minor (399 SAR) and `B2C_LUXURY` at `79900` minor (799 SAR). The `/pricing` page ([`apps/web/src/app/pricing/page.tsx#L25`](file:///apps/web/src/app/pricing/page.tsx#L25)) renders these amounts without indicating whether VAT is included. Clicking "Select Plan" merely links to `/events/new` or `/contact` (no self-service checkout exists).
- **Documented Business Requirements**: Phase 16 specification specifies B2C packages in SAR per event: Economy 49, Basic 149, Professional 449, Luxury 899. SaaS prices must be inclusive of 15% VAT where applicable.

#### Impact & Consequences
- **Financial**: Selecting Option P1-A yields an additional 50 SAR per Professional event (+12.5%) and 100 SAR per Luxury event (+12.5%) in gross revenue.
- **Product**: Requires updating `DEFAULT_PLANS` constants, database seed functions, and `/pricing` card displays.
- **Legal/Tax**: Whether consumer-facing prices displayed to individuals (B2C) must legally be presented as inclusive of VAT under applicable Saudi consumer protection and tax rules is a matter for professional legal/tax review. Clearly documenting the pricing policy prevents consumer ambiguity.

#### Dependencies & Blockers
- Blocks: Finalizing plan constants in `@sharrifna/shared` and designing SaaS checkout screens.
- **Current Status**: `PENDING OWNER DECISION`

---

### Decision P2 — B2B Billing Model & Frequency

#### Concise Question
Are B2B packages structured as **Per-Event** license passes, **Recurring Subscriptions** (Monthly/Yearly), or a **Hybrid** offering both?

#### Illustrative Options for Owner Consideration (Unapproved)
* **Option P2-A (Per-Event Licensing Model)**:
  - B2B packages are priced per event: Starter 499 SAR/event, Business 1,499 SAR/event, Professional 3,499 SAR/event, Enterprise Custom quote.
  - Purchases grant event quota credits (`MAX_EVENTS += quota`) without recurring calendar expiration.
* **Option P2-B (Recurring Monthly/Yearly Subscription Model — Current Code Baseline)**:
  - B2B packages are billed on a recurring basis: Starter 499 SAR/month, Business 1,499 SAR/month, Professional 3,499 SAR/month (updating existing 2,999 SAR value), Enterprise Custom.
  - Yearly billing includes a 20% discount toggle as currently rendered on `/pricing`.
* **Option P2-C (Hybrid Multi-Model Architecture)**:
  - Allow corporate clients to select either a single-event corporate pass or an annual SaaS subscription with recurring monthly event allotments.

#### Existing Executable Behavior vs. Documented Business Requirements
- **Existing Executable Behavior**: [`packages/shared/src/plans.ts#L134-L210`](file:///packages/shared/src/plans.ts#L134-L210) defines all B2B tiers as `billingModel: "MONTHLY"`, with `B2B_PRO` set to `299900` minor (2,999 SAR/mo). [`schema.prisma#L907-L912`](file:///packages/database/prisma/schema.prisma#L907-L912) supports all 4 billing model enum values (`PER_EVENT`, `MONTHLY`, `YEARLY`, `CUSTOM`). Subscriptions can only be assigned manually by platform admins.
- **Documented Business Requirements**: Phase 16 requirements list B2B packages under *"B2B packages — SAR per event"* (Starter 499, Business 1,499, Professional 3,499, Enterprise custom quote), alongside billing models `PER_EVENT`, `MONTHLY`, `YEARLY`, `CUSTOM`.

#### Impact & Consequences
- **Financial**: Monthly subscriptions establish recurring ARR, whereas per-event pricing accommodates episodic corporate event planners.
- **Technical**: Choosing recurring billing (Option P2-B or P2-C) requires building recurring tokenized payment sessions, renewal workers, and dunning management; choosing per-event (Option P2-A) simplifies the payment model to one-time charge sessions.

#### Dependencies & Blockers
- Blocks: Schema validation for subscription models, Moyasar payment session parameters, and recurring cron design.
- **Current Status**: `PENDING OWNER DECISION`

---

### Decision P3 — SaaS VAT Treatment

#### Concise Question
Are published platform SaaS package prices **inclusive** of 15% Saudi Value Added Tax (VAT), or should 15% VAT be calculated and added on top at checkout?

#### Illustrative Options for Owner Consideration (Unapproved)
* **Option P3-A (Tax-Inclusive Pricing)**:
  - Published price is the exact amount charged to the buyer's card (e.g. Economy = 49.00 SAR total, containing 42.61 SAR base + 6.39 SAR VAT).
* **Option P3-B (Tax-Exclusive Pricing)**:
  - Published price is the net platform fee; 15% VAT is appended during final checkout calculation (e.g. Starter = 499.00 SAR base + 74.85 SAR VAT = 573.85 SAR total).
* **Option P3-C (B2C Inclusive, B2B Exclusive)**:
  - B2C packages are published inclusive of VAT; B2B corporate plans are published exclusive of VAT with tax itemized during checkout.

#### Existing Executable Behavior vs. Documented Business Requirements
- **Existing Executable Behavior**: Neither VAT inclusion nor VAT calculation is modeled for SaaS plans. `packages/database/prisma/schema.prisma` contains no tax fields on `Plan` or `OrganizationSubscription`.
- **Documented Business Requirements**: *"SaaS prices inclusive of 15% VAT where applicable."*

#### Impact & Consequences
- **Financial**: If 49 SAR is inclusive of VAT, platform net revenue is 42.61 SAR. If exclusive, platform net revenue is 49.00 SAR and the buyer pays 56.35 SAR.
- **Legal/Tax**: Whether the platform is legally obligated to register for, collect, and remit VAT on SaaS fees depends on the company's corporate tax status and annual taxable supplies threshold under Saudi tax law. This requires formal professional tax counsel review.

#### Dependencies & Blockers
- Blocks: Checkout total computation, tax line-item display, and payment gateway charge parameters.
- **Current Status**: `PENDING PROFESSIONAL REVIEW`

---

### Decision P4 — Tax Treatment of Ticket Sales

#### Concise Question
How should Value Added Tax (VAT) and tax compliance be handled for attendee ticket sales across diverse event organizers (commercial entities, non-profits, individuals)?

#### Illustrative Options for Owner Consideration (Unapproved)
* **Policy Option P4-A (Organizer Assumes Direct Tax Responsibility — Pure Marketplace Model)**:
  - SHARRIFNA acts purely as an event technology platform.
  - Ticket face value belongs to the organizer. SHARRIFNA does not assess or collect VAT on the ticket price.
  - The organizer is legally responsible for reporting ticket revenues and remitting any applicable VAT to ZATCA based on their own tax registration status.
* **Policy Option P4-B (Configurable Organizer Tax Policy)**:
  - Organizers declare their VAT registration status and Tax Identification Number (TIN) in organization settings.
  - If registered, the organizer configures whether ticket prices are VAT-inclusive or if 15% VAT is collected on their behalf.
* **Policy Option P4-C (Maintain POLICY_PENDING)**:
  - Do not implement any automated tax collection or withholding on the ticket face value until formal professional tax counsel is obtained.

#### Existing Executable Behavior vs. Documented Business Requirements
- **Existing Executable Behavior**: `createOrderWithReservation` ([`services.ts#L2421-L2429`](file:///packages/database/src/services.ts#L2421-L2429)) assesses zero tax on ticket items; `totalMinor = subtotalMinor + platformFeeMinor`.
- **Documented Business Requirements**: *"Organizer ticket-tax policy remains POLICY_PENDING. Do not hardcode unresolved tax or payout policy."*

#### Impact & Consequences
- **Financial & Legal**: Collecting tax without an established legal framework creates escrow and remittance liabilities. Whether SHARRIFNA operates as an undisclosed agent, disclosed agent, or pure SaaS vendor has profound VAT implications under KSA tax laws. A technical audit cannot resolve these legal obligations.

#### Dependencies & Blockers
- **Strict Rule**: Technical implementation of ticket tax withholding or pass-through is **STRICTLY BLOCKED** until formal tax counsel provides written policy specifications.
- **Current Status**: `POLICY_PENDING` / `PENDING PROFESSIONAL REVIEW`

---

### Decision P5 — Platform Service Fee Model & VAT

#### Concise Question
Is the platform service fee (5%) **charged to the ticket buyer** on top of the ticket price, or **deducted from the organizer's net settlement**? How is the 15% VAT on this fee collected and accounted for?

#### Illustrative Options for Owner Consideration (Unapproved)
* **Option P5-A (Buyer Surcharge — Aligned with Existing Code Path)**:
  - Ticket Face Value: 100.00 SAR
  - Platform Fee (5%): 5.00 SAR
  - VAT on Platform Fee: Billed to buyer (+0.75 SAR = 105.75 SAR total) or absorbed by platform (105.00 SAR total).
  - Organizer Net Allocation: 100.00 SAR (100% face value).
* **Option P5-B (Organizer Commission Deduction)**:
  - Ticket Face Value: 100.00 SAR (Buyer pays exactly 100.00 SAR).
  - Platform Fee (5%): 5.00 SAR deducted from payout.
  - VAT on Platform Fee (15%): 0.75 SAR deducted from payout.
  - Organizer Net Allocation: 94.25 SAR net payout.

#### Existing Executable Behavior vs. Documented Business Requirements
- **Existing Executable Behavior**: In `createOrderWithReservation` ([`services.ts#L2427-L2429`](file:///packages/database/src/services.ts#L2427-L2429)), `platformFeeMinor` is hardcoded as `Math.round(subtotalMinor * 0.05)` (5.00 SAR) and added to `totalMinor` (105.00 SAR). The 15% VAT on the fee (0.75 SAR) is **not added to `totalMinor`**. In `getEventCommandCenterData` ([`services.ts#L9603`](file:///packages/database/src/services.ts#L9603)), `vatMinor` is calculated retroactively as a platform tax liability, not billed to the customer.
- **Documented Business Requirements**: *"Configurable 5% platform service fee for paid tickets. 15% VAT on the platform fee where applicable."*

#### Impact & Consequences
- **Financial**: Under current code, the platform collects a 5% fee but must absorb the 15% VAT on that fee out of its own margin unless the VAT is added to the checkout total or deducted from payouts.
- **Product**: Option P5-A provides transparency to organizers (they receive 100% of ticket price), while Option P5-B provides a cleaner checkout experience for buyers (no added fees at checkout).

#### Dependencies & Blockers
- Blocks: Finalizing `totalMinor` calculation in `createOrderWithReservation` and defining the buyer checkout itemization.
- **Current Status**: `PENDING OWNER DECISION`

---

### Decision P6 — Organizer Settlements & Payout Terms

#### Concise Question
What are the operational and commercial terms governing organizer ticket revenue payouts, holding periods, reserve accounts, and banking requirements?

#### Illustrative Options for Owner Consideration (Unapproved)
* **Option P6-A (Post-Event Settlement with Holding Period)**:
  - Funds held in escrow until the event successfully concludes.
  - Net revenue released to organizer bank account after an agreed holding period (e.g. 3 business days post-event), minus any processed refunds.
* **Option P6-B (Rolling Settlement with Reserve)**:
  - An agreed percentage of ticket revenue disbursed periodically on a rolling schedule.
  - A percentage retained as a rolling security reserve until post-event to cover attendee refund claims.
* **Option P6-C (Manual Administrative Approval Disbursal)**:
  - Organizers request payout from their event dashboard once minimum threshold is reached.
  - Disbursal executed manually via corporate bank transfer following platform administrator verification.

#### Existing Executable Behavior vs. Documented Business Requirements
- **Existing Executable Behavior**: Completely **NOT IMPLEMENTED**. The codebase contains no payout tables, no bank account/IBAN models, no settlement schedules, and no payout APIs. `netRevenueMinor` in `services.ts#L9604` is an ephemeral analytics KPI, not an executable balance.
- **Documented Business Requirements**: Distinct separation of ticket revenue, platform fees, VAT, refunds, and organizer payouts.

#### Impact & Consequences
- **Financial Risk**: Disbursing ticket funds prior to event execution exposes the platform to complete financial liability if an organizer cancels their event after funds have been disbursed.
- **Legal/Regulatory**: Facilitating payouts in Saudi Arabia requires AML checks, commercial registration verification, and corporate IBAN matching the entity name. A technical audit cannot establish settlement rules.

#### Dependencies & Blockers
- Blocks: Schema design for `organizer_bank_accounts` and `organizer_payouts`, and the settlement reconciliation pipeline.
- **Current Status**: `PENDING OWNER DECISION` & `PENDING PROFESSIONAL REVIEW`

---

### Decision P7 — Refund Fee Retention Policy

#### Concise Question
When an order or ticket is refunded (either customer-requested or event cancellation), is the 5% platform service fee refunded to the buyer, deducted from the organizer, or retained by the platform?

#### Illustrative Options for Owner Consideration (Unapproved)
* **Option P7-A (Platform Fee is Strictly Non-Refundable)**:
  - Intended Refund to Customer: Ticket Face Value only (100.00 SAR).
  - Platform Service Fee: Retained by SHARRIFNA (5.00 SAR) to cover payment gateway processing expenses and operational overhead.
* **Option P7-B (Full 100% Refund to Customer; Organizer Absorbs Fee)**:
  - Intended Refund to Customer: Full 100% of order total (105.00 SAR).
  - Platform Fee Recovery: Platform retains its 5.00 SAR fee by deducting it from the organizer's settlement balance.
* **Option P7-C (Full 100% Refund to Customer; Platform Waives Fee — Current Code Baseline)**:
  - Intended Refund to Customer: Full 100% of order total (105.00 SAR).
  - Platform Fee Treatment: Platform cancels its 5% fee and absorbs any unrecoverable gateway processing fees.

#### Existing Executable Behavior vs. Documented Business Requirements
- **Existing Executable Behavior**: `processPaymentRefund` ([`services.ts#L3146-L3215`](file:///packages/database/src/services.ts#L3146-L3215)) defaults `refundAmountMinor` to `order.totalMinor` (recording a 100% refund of both subtotal and fee in local database records). It does not invoke an external payment-provider refund API call, and does not differentiate between face value and platform service fee.
- **Documented Business Requirements**: Refunds update ticket state and revoke credentials; financial transitions must be auditable and idempotent.

#### Impact & Consequences
- **Financial**: If an actual refund is executed externally and the payment provider retains its original transaction processing fees, issuing a 100% refund to the attendee without retaining the platform fee or recovering costs from the organizer would result in a net cash deficit to the platform. Under the current implementation, no external provider refund is executed, so this remains a hypothetical financial risk conditional on provider execution and contract terms, rather than a realized loss.
- **Product**: Clear refund terms must be displayed on the checkout modal before attendee payment.

#### Dependencies & Blockers
- Blocks: Refund calculation logic in `processPaymentRefund` and attendee checkout terms and conditions.
- **Current Status**: `PENDING OWNER DECISION`

---

## 5. Technical Implementation Gaps Register

The following items are confirmed engineering gaps in the current repository baseline. They are documented here as implementation tasks to be engineered during Phase 16, **not** as decisions already approved or deferred:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ TECHNICAL IMPLEMENTATION GAPS REGISTER (PHASE 16)                                                      │
├────┬──────────────────────────────────────────┬───────────────────────┬────────────────────────────────┤
│ ID │ Technical Capability                     │ Current State         │ Required Invariant & Evidence  │
├────┼──────────────────────────────────────────┼───────────────────────┼────────────────────────────────┤
│ G1 │ Durable Webhook Deduplication            │ In-memory Set         │ Durable idempotency barrier    │
│ G2 │ Multi-Instance Concurrency Serialization │ Status check only     │ DB concurrency serialization   │
│ G3 │ Ambiguous Provider Reconciliation Cron   │ Missing               │ Background sync before expire  │
│ G4 │ SaaS Self-Service Checkout Engine        │ Missing (admin only)  │ Gateway subscription session   │
│ G5 │ Automated Entitlement Enforcement        │ 3 of 11 enforced      │ Guards on all 11 features      │
│ G6 │ ZATCA E-Invoicing & Receipts Engine      │ Missing               │ Professional review & e-invoice│
│ G7 │ AI Credit Grant on Plan Purchase         │ Disconnected models   │ Auto-provisioning on active sub│
└────┴──────────────────────────────────────────┴───────────────────────┴────────────────────────────────┘
```

### Gap G1: Durable Payment-Webhook Deduplication
- **Current Implementation**: `MoyasarPaymentProvider` tracks processed events using `const globalProcessedWebhookEvents = new Set<string>();` in process memory ([`moyasar-adapter.ts#L55`](file:///packages/shared/src/moyasar-adapter.ts#L55)).
- **Required Invariant**: A payment webhook event must be processed at most once. Replays must return HTTP 200 idempotently without re-executing fulfillment. Webhook event deduplication must be durable across server restarts, serverless cold starts, and multi-instance deployments.
- **Failure Scenarios**: In-memory `Set` loses history upon server restart, serverless scaling, or across multiple container instances, allowing duplicate webhooks to pass deduplication checks.
- **Possible Implementation Patterns**:
  - Persistent database table (`PaymentWebhookEvent`) with unique constraint on `(provider, eventId)`.
  - Distributed cache with atomic write-if-absent (e.g. Redis `SETNX`).
  - Idempotent upsert on payment transaction records.
- **Verification Evidence**: Automated replay test delivering identical webhook payloads 10 times consecutively over independent connections, resulting in exactly 1 database write and 9 idempotent responses.

### Gap G2: Multi-Instance Payment Concurrency Serialization
- **Current Implementation**: `processVerifiedPaymentSuccess` executes inside `prisma.$transaction`, but relies on an application-level status check (`if (order.status === "PAID") return ...`) without explicit database-level locking.
- **Required Invariant**: Concurrent execution of payment fulfillment for the same order across multiple instances must not create duplicate tickets, duplicate inventory decrements, or duplicate payment records.
- **Failure Scenarios**: Two simultaneous webhooks or verify requests read `order.status === "PENDING"` concurrently before either commits `order.status = "PAID"`.
- **Possible Implementation Patterns**:
  - Transactional advisory locks (`SELECT pg_advisory_xact_lock(...)`).
  - Row-level locking (`SELECT ... FOR UPDATE`).
  - Unique constraint ledger insertion barriers with optimistic concurrency control.
- **Verification Evidence**: Multi-client concurrent execution test over independent PostgreSQL connections verifying exactly one process fulfills tickets and the other receives an idempotent response. Passing in-memory tests does not certify this.

### Gap G3: Payment Reconciliation for Ambiguous Provider Outcomes
- **Current Implementation**: No background reconciliation worker exists. An order whose webhook is dropped or delayed beyond 15 minutes is marked `EXPIRED` by the lazy expiration cleaner ([`services.ts#L2342-L2363`](file:///packages/database/src/services.ts#L2342-L2363)).
- **Required Invariant**: Ambiguous provider outcomes (network timeout, dropped webhook, delayed response) must not leave orders in an inconsistent state or cause paid reservations to be expired.
- **Failure Scenarios**: An attendee completes payment on Moyasar's hosted page, but the webhook is delayed or dropped; the order expires and inventory is released, resulting in money charged with no ticket issued.
- **Possible Implementation Patterns**:
  - Scheduled background reconciliation task querying Moyasar's authoritative API (`fetchAuthoritativePayment`) for orders in `PENDING` state nearing expiration.
  - Webhook dead-letter queue with exponential backoff retries.
  - Synchronous provider status check on order lookup.
- **Verification Evidence**: Automated test verifying that an unconfirmed order with a successful gateway charge is reconciled to `PAID` rather than expired.

### Gap G4: Self-Service SaaS Plan Checkout & Renewal
- **Current Implementation**: Subscriptions can only be assigned manually by a platform administrator via `POST /api/v1/admin/organizations/[id]/subscription` ([`services.ts#L8254`](file:///packages/database/src/services.ts#L8254)).
- **Required Invariant**: Organization owners must be able to select a plan on `/pricing`, complete payment via gateway checkout, and have the subscription activated automatically.
- **Verification Evidence**: Automated end-to-end flow from checkout initiation to webhook fulfillment and entitlement activation.

### Gap G5: Comprehensive Feature Entitlement Enforcement
- **Current Implementation**: Only `MAX_EVENTS`, `PAID_TICKETS`, and `PREMIUM_TEMPLATES` are checked in application routes. The remaining 8 entitlement keys (`MAX_GUESTS_PER_EVENT`, `AI_CREDITS_INCLUDED`, `WHATSAPP_MESSAGING`, `SMS_MESSAGING`, `EMAIL_MESSAGING`, `CUSTOM_BRANDING`, `EXPORT_REPORTS`, `TEAM_MEMBERS_LIMIT`) are unenforced in route handlers.
- **Required Invariant**: Any feature declared in `PlanEntitlement` must block execution when an organization's active plan does not permit it.
- **Verification Evidence**: Route-level unit and integration tests confirming HTTP 403 `ENTITLEMENT_FORBIDDEN` or `ENTITLEMENT_LIMIT_REACHED` on all 11 keys.

### Gap G6: ZATCA Electronic Invoicing & Tax Receipts
- **1. What Was Found in the Inspected Repository**:
  - `NOT FOUND`: No ZATCA Phase 1 or Phase 2 XML generation exists.
  - `NOT FOUND`: No cryptographic stamp, ECDSA public/private key pairs, or CSID management exists.
  - `NOT FOUND`: No ZATCA-compliant QR code generation (TLVs for seller name, VAT number, timestamp, total, VAT total, hash, signature) exists. (Existing QR code generation in `crypto-qr.ts` is strictly for gate admission passes, not tax invoices).
  - `NOT FOUND`: No integration with ZATCA (Fatoora) clearance/reporting APIs.
  - `NOT FOUND`: No sequential tax invoice numbering engine.
- **2. Formal Applicability Determination**:
  - **NOT DETERMINED**: The inspected repository contains no legal or tax assessment determining whether SHARRIFNA is legally classified as a direct merchant, a disclosed agent, an undisclosed commission agent, or purely a software-as-a-service provider. Under ZATCA regulations, e-invoicing obligations depend entirely on this legal classification and corporate tax registration status.
- **3. Professional Review & Approval Requirements**:
  - Formal professional tax and legal counsel must review the business model to determine whether SHARRIFNA must issue ZATCA-compliant e-invoices for SaaS packages, ticket platform fees, or total ticket sales.
  - Written owner approval is required before architecting or implementing any e-invoicing engine.

### Gap G7: AI-Credit Automatic Provisioning & Balance Synchronization
- **Current Implementation**: `Organization.aiCreditBalance` and `AIWallet.balance` are separate database fields. Assigning a plan with `AI_CREDITS_INCLUDED` does not update either credit balance.
- **Required Invariant**: Activating or renewing a subscription must automatically top up or reset the organization's AI credit wallet balance in accordance with the plan definition.
- **Verification Evidence**: Atomic credit allocation test linked with the Phase 15 non-negative balance check constraint.

### Deferred Code-Review Finding: Potential Refund-Amount Fallback Issue (`params.refundAmountMinor || order.totalMinor`)
- **Code Locations**:
  - [`packages/database/src/services.ts#L3195`](file:///packages/database/src/services.ts#L3195): `amountMinor: params.refundAmountMinor || order.totalMinor`
  - [`apps/web/src/app/api/v1/webhooks/payments/[provider]/route.ts#L98`](file:///apps/web/src/app/api/v1/webhooks/payments/[provider]/route.ts#L98): `refundAmountMinor: parsedPayload.amountMinor || order.totalMinor`
- **Mechanism & Finding**:
  - The fallback expression uses the JavaScript logical OR operator (`||`) rather than the nullish coalescing operator (`??`) or explicit numeric validation.
  - In JavaScript, `0` is a falsy value (`Boolean(0) === false`). If `params.refundAmountMinor` is explicitly passed as `0` (e.g. for a zero-value cancellation, uncharged reservation void, or metadata-only adjustment), or if an incoming gateway payload contains `amount: 0`, the expression `0 || order.totalMinor` silently evaluates to `order.totalMinor`.
- **Upstream Validation**:
  - No validation exists in `webhooks/payments/[provider]/route.ts` or `processPaymentRefund` to check whether `amountMinor` is positive, zero, or undefined before the fallback evaluates.
- **Partial Refund Inconsistency**:
  - `processPaymentRefund` unconditionally revokes all admission credentials, invalidates all tickets, and marks the entire order `status = "REFUNDED"`, regardless of whether `refundAmountMinor` represents a partial amount or the full balance.
- **Risk Assessment & Confidence**:
  - **High confidence** that an intentional zero (`0`) triggers an unintended fallback to the full order amount due to falsy evaluation.
  - **Deferred Action**: Formally recorded as a deferred code-review hardening item for Phase 16 implementation; no application code is modified during this documentation task.

---

## 6. Verification & Environmental Gate Matrix

The technical readiness of Phase 16 capabilities is strictly separated into four distinct verification levels:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ VERIFICATION & ENVIRONMENTAL GATES                                                                     │
├─────────────────────────┬──────────────────────┬───────────────────────────────────────────────────────┤
│ Verification Level      │ Status               │ Environmental Conditions & Constraints                │
├─────────────────────────┼──────────────────────┼───────────────────────────────────────────────────────┤
│ 1. Code-Level           │ PASS (In-Memory)     │ Verified via vitest using memoryStore.                │
│ 2. PostgreSQL Test DB   │ BLOCKED / UNVERIFIED │ No running PostgreSQL instance on localhost:5432.      │
│ 3. Provider Sandbox     │ BLOCKED / UNVERIFIED │ No Moyasar test API keys configured in environment.   │
│ 4. Live Production      │ STRICTLY BLOCKED     │ Awaiting Phase 15 closure, owner KYC, and live keys.  │
└─────────────────────────┴──────────────────────┴───────────────────────────────────────────────────────┘
```

> [!WARNING]
> **TESTING LIMITATION**:
> Passing the local test suite (390 tests in `vitest`) does **not** certify PostgreSQL database integration or multi-process concurrency safety. Multi-connection transactional advisory locks, row locks, check constraints, and unique ledger constraints require verification against a real, disposable PostgreSQL database.

---

## 7. Next Steps & Sign-Off Requirements

To advance from preparation into execution:
1. **Owner Scope Sign-Off on Phase 15**: Resolve Decisions A, B, C, and D in [`docs/phase15/phase15-owner-scope-decisions.md`](file:///docs/phase15/phase15-owner-scope-decisions.md).
2. **Execute PostgreSQL Concurrency Certification**: Run the integration test harness against a disposable PostgreSQL instance to formally close Phase 15.
3. **Owner Commercial Decisions on Phase 16**: Provide written instructions on Decisions P1 through P7 in this document.
4. **Formal Authorization**: Unlock Phase 16 for implementation only after the prerequisites above are met.

---

## 8. Sign-Off Block

```
================================================================================
OWNER & CLIENT DECISION ACKNOWLEDGMENT:

Decision P1 (B2C Pricing):        [ Option P1-A (449/899) / Option P1-B (399/799) ]
Decision P2 (B2B Billing Model):  [ Option P2-A (Per-Event) / Option P2-B (Monthly) / Option P2-C (Hybrid) ]
Decision P3 (SaaS VAT Treatment): [ Option P3-A (Inclusive) / Option P3-B (Exclusive) / Option P3-C (Hybrid) ]
Decision P4 (Ticket Sales Tax):   [ Option P4-A (Marketplace) / Option P4-B (Configurable) / Option P4-C (Pending) ]
Decision P5 (Platform Fee & VAT): [ Option P5-A (Buyer Surcharge) / Option P5-B (Organizer Commission) ]
Decision P6 (Settlements Policy): [ Option P6-A (Post-Event) / Option P6-B (Rolling) / Option P6-C (Manual) ]
Decision P7 (Refund Fee Policy):  [ Option P7-A (Fee Retained) / Option P7-B (Org Absorbs) / Option P7-C (Waived) ]

Owner Sign-Off Signature:         _________________________________________
Date:                             _________________________________________
================================================================================
```

```
================================================================================
CURRENT PHASE STATUS VERDICT:
Phase 15:                         PARTIAL PASS — NOT CLOSED
Phase 16:                         STRICTLY LOCKED — PREPARATION ONLY
PostgreSQL Concurrency Gate:      BLOCKED / NOT VERIFIED
Contractual Scope Status:         UNVERIFIED
================================================================================
```
