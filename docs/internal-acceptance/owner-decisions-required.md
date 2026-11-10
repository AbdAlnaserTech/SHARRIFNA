# SHARRIFNA — Owner Decisions Required (Pre-Production Commercial Gate)

**Milestone:** Post-Phase 16 Product Acceptance & Commercial Model Audit  
**Date:** October 28, 2026 (Updated & Reconciled)  
**Auditor:** Antigravity Autonomous Lead Architect  
**Status:** Living Commercial Decision Log  

---

## Executive Summary

Before transitioning from internal simulation to live commercial operations (Phase 17 / Final Production Go-Live), the product owner must review confirmed commercial rules versus decisions that remain pending approval.

---

## 1. Confirmed Rules (Implemented & Verified in Code & DB)

| Confirmed Policy | Domain | Rule Specification | Enforcement Mechanism |
| :--- | :--- | :--- | :--- |
| **B2C Catalog Pricing** | B2C Individual | Economy: 49 SAR, Basic: 149 SAR, Pro: 449 SAR, Luxury: 899 SAR. | **15% VAT Included** in face price under ZATCA rules. Model: `PER_EVENT`. |
| **B2B Default Pricing** | B2B Corporate | Starter: 499 SAR, Business: 1,499 SAR, Pro: 3,499 SAR, Enterprise: Custom. | **PER_EVENT** license. Net price + 15% VAT on invoice. |
| **Recurring Offerings Guard** | Subscriptions | Monthly and yearly offerings cannot be created by simply reusing per-event prices. | `createSubscriptionCheckoutSession` throws `RECURRING_SCHEDULE_PENDING`. |
| **AI Quota & Balance Cap** | Artificial Intelligence | Balance strictly cannot fall below 0. AI features stop safely at 0 balance. | `adjustAICredits` throws `INSUFFICIENT_CREDITS` if balance drops below zero. |
| **External Security Guard** | FinTech & Banking | All live payment gateways, credit card processing, and external bank transfers remain disabled. | Routes operate solely on internal ledgers; IBANs encrypted at rest (`aes-256-gcm`). |
| **Paid Ticket Revocation** | FinTech / Gate | Refunding a paid order immediately updates ticket to `REFUNDED` and gate admission credential to `REVOKED`. | Gate terminal rejects refunded ticket with `CREDENTIAL_REVOKED` and Arabic warning message. |

---

## 2. Register of Pending Decisions (Awaiting Owner Direction)

### DECISION 1: Additional Monthly & Yearly B2B Subscription Schedules
* **Context:** The default approved B2B prices (499, 1,499, 3,499 SAR) are for **single events**. The system supports `MONTHLY` and `YEARLY` billing modes architecturally, but does not have approved recurring price schedules.
* **Options for Owner:**
  * **Option A (Per-Event Only for Launch - Recommended):** Sell single event passes only. Enterprise and agencies needing multiple events can contact sales for custom multi-event packages. Minimum complexity.
  * **Option B (Establish Dedicated Recurring Schedule):** Approve distinct monthly subscription prices (e.g. Starter: 799 SAR/mo, Business: 2,499 SAR/mo, Pro: 4,999 SAR/mo) rather than reusing per-event prices.
* **Status:** **PENDING OWNER DIRECTION**.

---

### DECISION 2: Annual Subscription Discount Formulation
* **Context:** If recurring subscriptions are introduced, two standard billing discount models exist:
  * **Option A (2 Months Free = 10x Monthly - Recommended):** Annual price equals 10 monthly payments (16.67% effective discount). Transparent marketing: "اشتراك سنوي مع شهرين مجاناً".
  * **Option B (20% Flat Discount = 9.6x Monthly):** Annual price equals 12 monthly payments minus 20%.
* **Status:** **PENDING OWNER DIRECTION**.

---

### DECISION 3: B2B Tax Display and Invoicing Policy
* **Context:** In Saudi Arabia, B2C pricing is legally mandated to be advertised as VAT-inclusive. For B2B, quotes are typically net of VAT, with 15% itemized on the tax invoice.
* **Adopted Implementation:** B2C prices are VAT-inclusive ($Total = Advertised$); B2B quotes net with 15% VAT added at checkout ($Total = Subtotal \times 1.15$).
* **Owner Action Required:** Formally confirm this dual display policy as final platform policy.
* **Status:** **PENDING OWNER FORMAL CONFIRMATION**.

---

### DECISION 4: Organizer Settlement Payout Execution Policy
* **Context:** When organizers sell paid event tickets, ticket revenues accumulate in the platform holding account. The platform takes 5% platform fee + 15% VAT on fee, and net proceeds are owed to the organizer.
* **Options for Owner:**
  * **Option A (Admin SARIE Batch CSV - Recommended for Initial Launch):** Platform admin downloads payout batch CSV weekly, executes standard domestic bank transfer (SARIE) through Saudi corporate banking portal, and marks payouts as completed in Admin Console. Zero intermediate integration cost.
  * **Option B (Automated FinTech Transfer API):** Integrate Moyasar B2B Transfer API or Lean Technologies for automated programmatic disbursement. Requires banking escrow account.
* **Status:** **PENDING OWNER DIRECTION**.

---

### DECISION 5: AI Top-Up Product Pricing and Availability
* **Context:** Plans include specific AI credit allocations per cycle (Economy: 25, Basic: 50, Pro: 150, B2B Pro: 1000). AI usage stops safely at 0.
* **Options for Owner:**
  * **Option A (Hard Stop - Current Default):** When credits reach 0, AI features pause with a prompt to upgrade plan or contact support. Zero billing surprise risk.
  * **Option B (Prepaid AI Add-on Packs):** Enable organizers to buy top-up packs (e.g., 250 AI credits for 49 SAR) without upgrading their primary tier.
* **Status:** **PENDING OWNER DIRECTION**.
