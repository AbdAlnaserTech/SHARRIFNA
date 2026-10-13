# SHARRIFNA (شَرِّفنا) — Screen & State Inventory
**Document Version:** 1.0.0-MVP  
**Lead Agent:** Agent 1 (UI/UX Product Designer)

---

## 1. Screen Categorization Matrix
Every screen is engineered with 4 standard UI lifecycle states:
- **Default State (Loaded)**
- **Loading / Skeleton State**
- **Empty State (Actionable Call to Action)**
- **Error / Offline State**

---

## 2. Public & Marketing Module

| Screen ID | Route | Screen Name | Key Components & Micro-interactions |
| :--- | :--- | :--- | :--- |
| `PUB-01` | `/` | Marketing Homepage | Dark Luxury Hero, Dual Language Switcher, AI Studio interactive showcase, Live Template carousel, Pricing breakdown, Testimonial cards, Sticky CTA bar. |
| `PUB-02` | `/templates` | Template Directory | Filter pills (Weddings, Corporate, VIP), Responsive masonry grid, Hover card preview, "Use This Template" action. |
| `PUB-03` | `/pricing` | Pricing & Credit Bundles | Tier comparison cards (Starter, Pro, Enterprise), AI Credit top-up slider, FAQ accordion, Direct checkout trigger. |

---

## 3. Attendee & Event Landing Module

| Screen ID | Route | Screen Name | Key Components & Micro-interactions |
| :--- | :--- | :--- | :--- |
| `ATT-01` | `/e/[slug]` | Public Event Landing | Dynamic Cover banner, Countdown timer, Speaker cards, Agenda timeline, Venue map embed, Sticky RSVP / Register / Buy button. |
| `ATT-02` | `/e/[slug]/invitation/[token]` | VIP Interactive Invitation | Luxury envelope seal animation, ambient background audio toggle, refined Arabic typography (Tajawal), RSVP decision buttons, Companion input modal. |
| `ATT-03` | `/e/[slug]/register` | Free Registration Form | Form fields (Name, Email, Custom Questions), Instant validation, Terms checkbox, Submit button with loading spinner. |
| `ATT-04` | `/e/[slug]/tickets` | Ticket Selection Tier | Tier cards (VIP, General, Early Bird), Quantity incrementor, Remaining seat scarcity badge, Subtotal calculation bar. |
| `ATT-05` | `/e/[slug]/checkout/[orderId]` | Payment & Billing Screen | 15-minute countdown reserve timer, Order summary drawer, Payment method tabs (Mada, Apple Pay, Credit Card), Secure payment button. |
| `ATT-06` | `/e/[slug]/confirmation/[orderId]`| Order Confirmation | Animated luxury gold checkmark, Order ID, Invoice download link, E-ticket quick-link button, Add to Calendar (.ics). |
| `ATT-07` | `/pass/[ticketToken]` | Live E-Ticket Pass | High-contrast dynamic QR pass (256-bit CSPRNG token), live timestamp freshness indicator, event-scoped manual admission code, Venue directions, Apple Wallet badge. |

---

## 4. Organizer Dashboard & Event Workspace Module

| Screen ID | Route | Screen Name | Key Components & Micro-interactions |
| :--- | :--- | :--- | :--- |
| `DASH-01`| `/dashboard` | Command Center Overview | Stats cards (Total Revenue, Active Events, RSVPs, Attendance %), Recent Activity Feed, "Create New Event" prominent gold button. |
| `DASH-02`| `/events` | Events Management Hub | Filterable data table / grid view (Draft, Published, Completed), Search input, Event card with quick metric tags and meatball menu. |
| `WIZ-01` | `/events/new?step=1` | Wizard Step 1: Event Type | Categorized visual selection cards (Weddings, Corporate, Exhibition, Private, etc.) with preview icons. |
| `WIZ-02` | `/events/new?step=2` | Wizard Step 2: Access Model | Radio selector cards: Private Invitation, Free Registration, Paid Tickets, Mixed Access. |
| `WIZ-03` | `/events/new?step=3` | Wizard Step 3: Information | Event title, URL slug generator with live availability check, Date/time pickers, Timezone dropdown, Venue location autocomplete. |
| `WIZ-04` | `/events/new?step=4` | Wizard Step 4: Schedule | Drag-and-drop agenda item builder, Day tabs, Speaker assignment selector. |
| `WIZ-05` | `/events/new?step=5` | Wizard Step 5: Brand & Studio | Color picker with official Dark Luxury palette presets, Typography picker, AI Copy/Art prompt box, Split-screen live preview. |
| `WIZ-06` | `/events/new?step=6` | Wizard Step 6: Access Setup | Conditional setup: CSV Uploader for Guests, Question builder for Registrations, or Tier pricing table for Tickets. |
| `WIZ-07` | `/events/new?step=7` | Wizard Step 7: Review & Publish| Summary accordions of all steps, Validation warning checklist, "Save Draft", "Open Preview", and "Publish Event" triggers. |
| `WRK-01` | `/events/[id]/overview` | Event Command Center | Real-time sales charts, RSVP donut chart, Check-in velocity gauge, Quick link sharing toolbar. |
| `WRK-02` | `/events/[id]/guests` | Guest List Manager | Bulk CSV import modal with column mapper, Search, Group filters, Inline RSVP status tags, Resend invitation action. |
| `WRK-03` | `/events/[id]/tickets` | Ticket Tier Configuration | Add/Edit ticket modal, Inventory sliders, Early bird scheduling, Sales status switch. |
| `WRK-04` | `/events/[id]/orders` | Orders & Transactions | Data table with Order ID, Buyer, Amount, Gateway Status, Issue Refund modal with PIN confirmation. |
| `WRK-05` | `/events/[id]/check-in` | Gate Check-In Manager | Real-time scanner logs, Manual attendee search modal, Gate assignment controller, Scanner PWA launch button. |
| `WRK-06` | `/events/[id]/reports` | Reports & Analytics | Export to CSV/PDF dropdown, Attendance timeline chart, Revenue breakdown, Demographics / Group analytics. |

---

## 5. Gate Operations (Check-In Staff Scanner)

| Screen ID | Route | Screen Name | Key Components & Micro-interactions |
| :--- | :--- | :--- | :--- |
| `GATE-01`| `/gate/[eventId]/scan` | Gate Camera Scanner | Viewfinder overlay, Torch toggle, Instant full-screen status feedback: Green (`Valid`), Red (`Duplicate / Invalid`), Yellow (`Wrong Gate`). |
| `GATE-02`| `/gate/[eventId]/lookup` | Manual Search Fallback | Instant fuzzy search by Guest Name, Phone number or Ticket Number, Manual "Check-in" button with audit log note. |
| `GATE-03`| `/gate/[eventId]/stats` | Gate Inflow Summary | Real-time gate counters (Checked in / Total Expected), Battery & connectivity indicator (Online/Offline mode). |
