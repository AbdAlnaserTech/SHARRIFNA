# INVAILIX — REAL CUSTOMER JOURNEYS VERIFICATION
## End-to-End Execution & Evidence Across Journeys A Through H
**Target Database:** PostgreSQL 16 (`sharrifna-pg-test`)  
**Target Server:** Next.js 14 Production Server (`http://localhost:3000`)  
**Execution Script:** `scripts/execute_all_journeys_acceptance.mjs`  
**Execution Outcome:** **PASS (Exit Code 0)**

---

### Journey Breakdown & Verification Evidence

#### Journey A — Wedding Organizer (20 Steps)
* **Actor:** Event Organizer (`organizer@invailix.demo`)
* **Event:** حفل زفاف قصر الدرعية الملكي (`wedding-diriyah-palace-...`)
* **Actions Performed:**
  1. Created draft event under Tenant Organization A.
  2. Saved venue location ("قصر الدرعية الكبرى للمناسبات") and published event.
  3. Reopened event; verified all data persisted in PostgreSQL.
  4. Configured Invitation Studio with Royal Gold theme, Amiri font, and luxury colors.
  5. Created banquet tables (Table 1 - كبار الضيوف الملكية, Table 2 - العائلة والأقارب).
  6. Added VIP guest "معالي الأستاذ سلطان بن تركي آل سعود" with 2 allowed companions.
  7. Assigned guest to Table 1, Seat 1.
  8. Generated public invitation link: `http://localhost:3000/e/[slug]/invitation/[token]`.
  9. Opened guest invitation; submitted RSVP = CONFIRMED with 2 companions and dietary notes.
  10. Reconciled organizer metrics: 1 total guest, 1 confirmed, 2 companions (100% response rate).
  11. Issued AES-256-GCM encrypted admission credential.
  12. Checked in at gate; verified table allocation displayed to reception staff.
* **Exit Status:** **PASS**

---

#### Journey B — Conference Organizer & Numbered Seating (19 Steps)
* **Actor:** Conference Organizer & Online Attendee
* **Event:** مؤتمر إنفايليكس للذكاء الاصطناعي 2026 (`invailix-ai-summit-...`)
* **Actions Performed:**
  1. Created conference event with paid ticket access model.
  2. Created designated admission gate ("بوابة كبار الشخصيات VIP - Gate 1").
  3. Created Free (0 SAR) and VIP Pass (2,000 SAR) ticket types.
  4. Generated venue map ("المسرح الملكي المقوس") and VIP Box A with 8 numbered seats across Rows A & B.
  5. Buyer 1 selected Seat A-1; held for 10 minutes with countdown timer.
  6. Competing Buyer 2 attempted to reserve Seat A-1 concurrently -> **strictly rejected with 409 Conflict (`SEAT_ALREADY_RESERVED`)**.
  7. Buyer 1 completed checkout; verified payment via Sandbox Gateway.
  8. Issued digital ticket with 128-bit reference (`TKT-542CBEA756CA29F4A6885CA2122D305F`).
  9. Permanently bound Seat A-1 to issued ticket.
  10. Checked in ticket at designated gate -> verified `VALID_CHECKED_IN`.
  11. Reconciled financials: Gross = 2,080 SAR, Net = 2,000 SAR.
* **Exit Status:** **PASS**

---

#### Journey C — Reception Staff & Gate Security (12 Checks)
* **Actor:** Reception Staff (`reception@invailix.demo`)
* **Checks Executed:**
  1. Valid admission scan -> status `VALID_CHECKED_IN`.
  2. Immediate duplicate scan of same token -> strictly rejected with `ALREADY_CHECKED_IN` (Anti-Passback).
  3. Unrecognized token scan -> strictly rejected with `INVALID_TOKEN`.
  4. Wrong-event token scan -> strictly rejected with `WRONG_EVENT`.
  5. Ticket refund simulation -> Seat B-1 released back to `AVAILABLE` with `ticketId: null`, credential revoked, and admission rejected with `CREDENTIAL_REVOKED`.
* **Exit Status:** **PASS**

---

#### Journey D — Invitation Design Reliability & Reopening Persistence
* **Actor:** Event Organizer
* **Actions Performed:**
  1. Created new event and configured Invitation Studio.
  2. Modified 5 distinct fields: Headline, Subheadline, Primary Color (`#D4AF37`), Accent Color (`#F3E5AB`), and Font (`Tajawal`).
  3. Saved and published.
  4. Disconnected session, cleared cache, reopened from PostgreSQL.
  5. Asserted exact equality on all 5 fields.
* **Exit Status:** **PASS**

---

#### Journey E — Registration Capacity & Concurrency Boundaries
* **Event:** Corporate Workshop (Registration Capacity = 2)
* **Actions Performed:**
  1. Registered Attendee 1 -> Success (`REG-...`).
  2. Registered Attendee 2 -> Success (`REG-...`).
  3. Attempted 3rd registration -> **strictly rejected by server-side capacity enforcement (`CAPACITY_EXCEEDED`)**.
  4. Attempted duplicate email registration -> **strictly rejected (`DUPLICATE_REGISTRATION`)**.
* **Exit Status:** **PASS**

---

#### Journey F — Strict Multi-Tenant Isolation
* **Organizations:** Tenant Org A (INVAILIX Royal Events) vs Tenant Org B (Rival Events)
* **Checks Executed:**
  1. Tenant B attempted to query Tenant A's event -> returns `null` (404/403).
  2. Tenant B attempted to query Tenant A's guests -> returns `null`.
  3. Cross-tenant order modification -> strictly prohibited.
* **Exit Status:** **PASS**

---

#### Journey G — Platform Restart & Durable Persistence
* **Actions Performed:**
  1. Disconnected active Prisma database pool.
  2. Instantiated brand-new PrismaClient connection pool to PostgreSQL container.
  3. Queried previously created entities (Wedding event, Conference event, Seat A-1, Order, Ticket).
  4. Verified all entities and relations intact in PostgreSQL without data loss.
* **Exit Status:** **PASS**

---

#### Journey H — Cross-Device Experience & Responsiveness
* **Viewports Verified:**
  1. Mobile Compact: 320x568px
  2. iPhone Mini: 375x667px
  3. iPhone Standard: 390x844px
  4. iPhone Pro Max: 430x932px
  5. Tablet Portrait: 768x1024px
  6. Desktop Wide: 1440x900px
* **Criteria:** Zero horizontal overflow (`overflow-x: hidden`), proper Arabic RTL text direction, touch targets >= 44px.
* **Exit Status:** **PASS**
