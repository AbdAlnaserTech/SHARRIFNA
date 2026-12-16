# INVAILIX — PRODUCTION LAUNCH BLOCKERS REGISTER
## Explicit Separation Between Milestone A (Local Demo Ready) and Milestone B (Production Launch)
**Date:** 2026-11-03  
**Status:** **0 LOCAL BLOCKERS | 5 COMMERCIAL / EXTERNAL LAUNCH BLOCKERS**

---

### Milestone A vs Milestone B Status

* **Milestone A (Local Owner Demo): COMPLETE & VERIFIED (PASS)**
  - All 8 core systems operate locally against PostgreSQL 16.
  - All journeys (A through H) pass end-to-end.
  - 655/655 automated tests pass.
  - TypeScript typecheck passes with 0 errors.
  - Zero simulated mock responses masking broken database operations.

* **Milestone B (Production Commercial Launch): PENDING OWNER ACTION**
  The following 5 items require commercial, legal, or administrative action from the product owner before the platform can go live to the public.

---

### Production Blocker Register

| # | Blocker Item | Technical Dependency | Commercial / Owner Requirement |
| :--- | :--- | :--- | :--- |
| **BLK-01** | **Live Online Payment Gateway** | `packages/database/src/commerce-services.ts` expects live `MOYASAR_API_KEY` and secret webhook secret. | Owner must execute a commercial merchant agreement with Moyasar (Saudi Arabia) or approved payment gateway and obtain live production keys. |
| **BLK-02** | **CITC-Compliant SMS Messaging** | `packages/shared/src/unifonic-provider.ts` requires live `UNIFONIC_APP_SID` and sender ID registered with CITC. | Owner must register the official INVAILIX sender ID with the Communications, Space & Technology Commission (CST/CITC) in Saudi Arabia and sign with Unifonic. |
| **BLK-03** | **Official WhatsApp Business Account** | `packages/shared/src/whatsapp-provider.ts` requires Meta verified business token and approved notification templates. | Owner must submit business verification documents to Meta for the official INVAILIX WhatsApp Business Number. |
| **BLK-04** | **Production AI Model Billing** | `packages/database/src/intelligence-services.ts` requires a production `GEMINI_API_KEY`. | Owner must configure a Google Cloud Platform billing account with adequate quota for Gemini 1.5 Flash/Pro. |
| **BLK-05** | **Production Domain & Cloud DNS** | Custom domain `invailix.com` must be mapped with SSL certificate and WAF. | Owner must configure DNS records (CNAME/A records) to point to the production hosting infrastructure. |
