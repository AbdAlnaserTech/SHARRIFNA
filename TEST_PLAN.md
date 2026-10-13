# SHARRIFNA (شَرِّفنا) — Test Plan, Scenarios & Quality Gates
**Document Version:** 1.0.0-MVP  
**Lead Agent:** Agent 4 (QA / Test Engineer)  
**Philosophy:** Quality Built-In from Day One

---

## 1. Test Levels & Strategy Matrix

| Test Level | Scope | Framework / Tooling | Target Coverage |
| :--- | :--- | :--- | :--- |
| **Unit Testing** | Cryptographic QR signing, pricing calculations, capacity rules, validation schemas | Vitest / Jest | > 90% core logic |
| **API / Integration**| End-to-end endpoint validation, database transactional rollbacks, webhook idempotency | Supertest / Node-fetch | 100% critical endpoints |
| **End-to-End (E2E)** | Full browser journeys (Desktop & Mobile, Arabic RTL & English LTR) | Playwright | 100% of the 3 Release Scenarios |
| **Concurrency & Load**| Race conditions in ticket reservations and gate check-in double-scans | k6 / autocannon | 500 scans/sec stress |
| **Accessibility & A11y**| Contrast audits on Dark Luxury colors, screen reader announcements | Axe Core / Lighthouse | WCAG 2.1 AA |

---

## 2. The Three Required Release Scenarios (Automated E2E Gates)

### Scenario 1: Private Luxury Wedding Journey (VIP Guest & Companions)
1. **Organizer Setup:**
   - Create wedding event named "زفاف أحمد وسارة".
   - Set access model to `PRIVATE_INVITE`.
   - Upload CSV with 10 VIP guests (assigning companion allowances: +1 and +2).
   - Design luxury invitation in AI Studio and generate custom invitation tokens.
2. **Guest Interaction:**
   - VIP guest opens personalized token link `/e/ahmed-sara/invitation/[token]`.
   - Verify luxury animation, dark charcoal background `#1B1B1B`, gold CTA `#BC9368`.
   - Guest clicks "تأكيد الحضور" (RSVP Yes).
   - Guest fills in names for 2 companions and specifies dietary preference.
   - Verify immediate issuance of pass `/pass/[ticketToken]` containing cryptographic QR.
3. **Gate Check-In:**
   - Scanner scans the QR at gate.
   - Assert `200 OK`: "مرحباً بالضيف الكريم (+2 مرافقين)".
   - Assert real-time organizer dashboard displays 3 attendees checked in.

### Scenario 2: Free Tech Exhibition Journey (High-Volume Registration)
1. **Organizer Setup:**
   - Create exhibition "معرض التقنية والابتكار 2026".
   - Set access model to `FREE_REGISTRATION` with total capacity of 1,000.
2. **Attendee Registration:**
   - Attendee visits public page `/e/tech-expo-2026`.
   - Fills out registration form (Name, Job Title, Company, Phone).
   - Submits form -> Assert instant digital pass generation with signed QR token.
3. **Capacity & Gate Validation:**
   - Test capacity boundary: attempt registration when capacity is 1,000/1,000 -> Assert clear `CAPACITY_REACHED` UI error.
   - Attendee presents valid pass at gate scanner -> Assert check-in success.

### Scenario 3: Paid Conference Journey (Tickets, Checkout & Anti-Fraud Double Scan)
1. **Organizer Setup:**
   - Create conference "مؤتمر الذكاء الاصطناعي".
   - Configure 2 tiers: "Regular Pass" ($100) and "VIP Pass" ($400, capacity 50).
2. **Checkout & Payment:**
   - Attendee selects 1x VIP Pass.
   - System holds inventory for 15 minutes.
   - Attendee completes payment through test gateway.
   - System receives and reconciles asynchronous `payment.succeeded` webhook.
   - System transitions Order to `PAID` and delivers E-Ticket pass.
3. **Anti-Fraud Concurrency Test (Double-Scan):**
   - **Scan 1 (Gate A):** Gate scanner scans the QR.
   - Backend processes scan inside database transaction -> Returns `200 OK: Valid Entry`.
   - **Scan 2 (Gate B - 2 seconds later):** Fraudulent attempt with screenshot of identical QR.
   - Backend detects existing `check_in` record for token -> Returns `409 Conflict: ALREADY_CHECKED_IN`.
   - Scanner displays red flashing alarm screen: `تذكرة مستخدمة مسبقاً`.

---

## 3. Security, Penetration & Robustness Cases
- **Invalid or Forged Admission Token:** Submitting a forged, malformed, or nonexistent opaque token must trigger an immediate `400 INVALID_TOKEN` rejection upon authoritative server hash lookup.
- **Client-Side Price Manipulation:** Altering the unit price in the checkout POST payload must be rejected; the server recalculates all line items strictly from the `ticket_types` database table.
- **RTL / LTR Visual Regression:** Automated screenshot comparison verifying no clipped text, mirrored navigation bars, or layout breakage across Arabic and English.
