# SHARRIFNA (شَرِّفنا) — Remaining Blockers & External Integration Clearances
**Document ID**: `SHARRIFNA-BLOCKERS-2026-10-30`  
**Classification**: Operational Clearances & Commercial Dependencies Register  
**Authority**: Lead Autonomous QA Engineer & Technical Director  
**Date**: October 30, 2026  
**Status**: ACTIVE TRACKING

---

## 1. Executive Context

In accordance with Section 1 and Section 9 of the **Autonomous Product Engineering Master Directive**, the engineering team operates with full technical autonomy locally, but is strictly prohibited from:
- Activating live payment processing without owner approval.
- Activating paid SMS or WhatsApp telecommunication providers.
- Purchasing subscriptions or paid cloud infrastructure.
- Pushing code or deploying to public production environments.

This document identifies all external dependencies and the exact owner actions required to unlock live production operations.

---

## 2. External Integration Dependency Matrix

| # | Subsystem / External Provider | Current Integration Status | Verification Completed | Owner Clearance Required to Go Live | Technical Implications Upon Clearance |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Payment Gateway (Moyasar — Saudi Arabia)** | `BLOCKED_BY_EXTERNAL_INTEGRATION`<br>(Operating in verified Sandbox Test-Double Mode) | Verified order reservation, 15% Saudi VAT calculation, webhook signature checking, idempotent reconciliation, and ticket issuance upon mock payment. | 1. Sign commercial merchant agreement with Moyasar.<br>2. Provide live production API keys (`MOYASAR_API_KEY`, `MOYASAR_WEBHOOK_SECRET`). | Switch environment variables in production host; zero code changes needed. Platform will immediately process live mada, Visa, Mastercard, and Apple Pay. |
| **2** | **Telecom SMS (Unifonic — Saudi Arabia)** | `BLOCKED_BY_EXTERNAL_INTEGRATION`<br>(Operating in verified Sandbox Delivery Queue) | Verified Saudi mobile number format validation (+966 5X XXX XXXX), message template variable interpolation, and internal dispatch queue. | 1. Submit Commercial Registration (CR) to CITC.<br>2. Secure approved SMS Sender ID (`SHARRIFNA`).<br>3. Provide Unifonic live App SID & secret. | Configure Unifonic production credentials in `.env.production`. Platform will immediately transmit automated SMS tickets and RSVP reminders. |
| **3** | **Meta WhatsApp Cloud API** | `BLOCKED_BY_EXTERNAL_INTEGRATION`<br>(Operating via direct WhatsApp Web Share Links) | Verified luxury Arabic invitation copy, direct wa.me URL generator, and tokenized RSVP link payload. | 1. Verify Meta Business Manager account.<br>2. Register official WhatsApp Business phone number.<br>3. Submit Arabic invitation templates for Meta approval. | Configure Meta System User Access Token and Phone Number ID. Automated server-side WhatsApp dispatch will activate seamlessly. |
| **4** | **Production Cloud Hosting & Domain** | `BLOCKED_BY_EXTERNAL_INTEGRATION`<br>(Operating on local environment) | Production Next.js build compiled, database migrations applied to PostgreSQL 16, health checks verified. | 1. Authorize cloud hosting account (Vercel Enterprise, AWS ECS, or DigitalOcean).<br>2. Point DNS records (`sharrifna.com`) to hosting target. | Run `npx prisma migrate deploy` and deploy production build container. |
| **5** | **Physical Hardware Barcode Scanner On-Site Testing** | `PENDING_PHYSICAL_HARDWARE`<br>(Verified via Real Browser HID Keyboard Wedge Simulation) | Verified rapid character burst listener (<70ms inter-key delay), Enter suffix parsing, Web Audio chime synthesis, and haptic feedback. | Event operations team to conduct 2-minute physical scanner check on-site using Zebra/Honeywell scanners per `docs/hardware/qr-scanner-compatibility-guide.md`. | No software changes required. Hardware scanners function out of the box in standard USB/Bluetooth HID mode. |

---

## 3. Commercial & Commercial Model Invariants

The platform's commercial model remains strictly adhering to the owner's approved single-event pass structure:
- **B2C Event Passes (VAT Included)**:
  - Economy: 49 SAR
  - Basic: 149 SAR
  - Professional: 449 SAR
  - Luxury: 899 SAR
- **B2B Event Passes (Net + 15% VAT on invoice)**:
  - Starter: 499 SAR
  - Business: 1,499 SAR
  - Professional: 3,499 SAR
  - Enterprise: Custom SLA
- **No Recurring Monthly/Annual Subscriptions**: Intentionally rejected by code guards in `commerce-services.ts` until approved by the owner.

---

## 4. Release Gate Verdict

Based on the criteria defined in Section 12 of the Master Directive:
- **Internal Product Architecture, Code Quality & Local Testing**: **READY_FOR_OWNER_REVIEW**
- **Live External Telecom & Payment Deployment**: **NOT_READY — BLOCKERS REMAIN (AWAITING OWNER PRODUCTION CREDENTIALS)**
