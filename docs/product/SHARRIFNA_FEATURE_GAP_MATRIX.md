# SHARRIFNA (شَرِّفنا) — Comprehensive Feature Gap Matrix
**Document ID**: `SHARRIFNA-GAP-MATRIX-2026-10-30`  
**Classification**: Product Engineering Specification  
**Authority**: Lead Autonomous Engineering Agent & Technical Director  
**Date**: October 30, 2026  
**Status**: APPROVED

---

## 1. Matrix Overview

This matrix evaluates SHARRIFNA against the competitive intelligence gathered from Cvent, Event.sa, Dhaifan, Platinumlist, Bizzabo, and webook, identifying exact gaps and defining high-priority original engineering solutions.

---

## 2. Comprehensive Domain Gap Analysis

### Domain A: Field Reception & Access Control

| Feature | Competitor Benchmark | SHARRIFNA Current Status | Gap Description | Original Engineering Solution | Priority | Effort / Risk |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **USB/Bluetooth Hardware Scanner Support** | Cvent / Platinumlist use dedicated barcode scanners with HID emulation. | `PARTIALLY_IMPLEMENTED` | Scanner input only works when an HTML text input is manually clicked and focused. | Implement a global `window` keyboard event listener in `GateScanner.tsx` capturing rapid keystroke bursts (<40ms) with Enter/Tab terminators, decoupling scanning from input focus. | **P0** | Low / Low |
| **Multi-Gate Reception Staff Scoped RBAC** | Cvent OnArrival / Event.sa assign staff strictly to specific entrances with zero admin access. | `PARTIALLY_IMPLEMENTED` | Organization `STAFF` role gives access to all events and all gates in the organization. | Introduce `EventReceptionStaff` model with roles: `RECEPTION_SCANNER`, `RECEPTION_OPERATOR`, `RECEPTION_MANAGER`. Strictly isolate staff from financials, billing, and other events. | **P0** | Med / Med |
| **Granular Companion Check-In** | Dhaifan allows ushers to track primary guest and partial companions. | `PARTIALLY_IMPLEMENTED` | CheckIn marks the whole party admitted; companions arriving later are rejected as duplicates. | Add `admittedCompanionsCount` to `CheckIn`. Add an instant counter dialog on scan: "Admit [ 1 | 2 | All ] companions". Allow subsequent scans up to `companionsConfirmed`. | **P0** | Med / Low |
| **PostgreSQL Partial Unique Constraint** | Platinumlist / webook enforce database-level duplicate rejection under load. | `COMPLETE_AND_VERIFIED` (in transaction) | Relies on Prisma transaction query check rather than an explicit partial unique index on active check-ins. | Add database index: `CREATE UNIQUE INDEX uq_check_ins_active_credential ON check_ins (credential_id) WHERE is_reversed = false AND status = 'VALID_CHECKED_IN';` | **P1** | Low / Low |
| **Per-Gate Live Telemetry Counters** | Event.sa / Cvent show live throughput per turnstile/gate. | `PARTIALLY_IMPLEMENTED` | Shows overall event attendance and recent feed, but lacks per-gate breakdown cards (e.g. VIP Gate: 45, Main: 320). | Extend `getEventAttendanceMetrics` to compute `gateBreakdown` aggregating check-ins and companion counts per gate. | **P1** | Low / Low |
| **Kiosk Self-Check-In Mode** | Bizzabo / Cvent support attendee self-scanning on iPad stands. | `MISSING` | Gate terminal is designed exclusively for staff ushers. | Add a toggleable full-screen "Self-Service Kiosk Mode" with simplified welcome UI, audio prompt, and automatic 4-second reset. | **P2** | Med / Low |

---

### Domain B: Guest Experience & RSVP

| Feature | Competitor Benchmark | SHARRIFNA Current Status | Gap Description | Original Engineering Solution | Priority | Effort / Risk |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **Mobile Wallet Pass (.pkpass)** | Event.sa / webook provide Apple Wallet passes with dynamic lock-screen updates. | `MISSING` | Digital pass is currently rendered only via web browser page (`/e/[slug]/pass`). | Generate standard PKPass files for iOS and Google Wallet passes for Android containing the verified SVG QR code. | **P2** | Med / Med |
| **Direct WhatsApp RSVP Delivery** | Dhaifan sends WhatsApp messages with interactive response buttons. | `BLOCKED_BY_EXTERNAL_INTEGRATION` | Supported via direct WhatsApp share links (`https://wa.me/?text=...`) and internal delivery queues; live API requires Meta credentials. | Maintain verified sandbox messaging queue; provide 1-click WhatsApp web dispatch with pre-filled luxury Arabic invitation text. | **P1** | Low / Low |
| **Guest Calendar Integration (ICS)** | Cvent / Bizzabo offer 1-click Add to Google/Apple Calendar. | `COMPLETE_AND_VERIFIED` | ICS file generation exists in public event pages. | Ensure .ics download link is prominently featured on both the invitation page and the confirmation ticket pass. | **P1** | Low / Low |

---

### Domain C: Invitation Design & Customization

| Feature | Competitor Benchmark | SHARRIFNA Current Status | Gap Description | Original Engineering Solution | Priority | Effort / Risk |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **Multilayer Canvas Editing** | Dhaifan has fixed static image templates. | `COMPLETE_AND_VERIFIED` | SHARRIFNA already surpasses competitors with a full React canvas editor, custom Arabic fonts, and SVG/PDF export. | Maintain and optimize canvas rendering performance on low-end mobile devices. | **P1** | Low / Low |
| **AI Arabic Calligraphy & Text Styling** | Cvent / Bizzabo have English-first generic text editors. | `COMPLETE_AND_VERIFIED` | Grounded Arabic copy suggestions generated via `intelligence-services.ts`. | Add curated Saudi social phrases ("بارك الله لهما وبارك عليهما", "حياكم الله في ليلتنا المباركة", etc.) as 1-click presets in the studio. | **P1** | Low / Low |

---

### Domain D: Commercial Model & Compliance

| Feature | Competitor Benchmark | SHARRIFNA Current Status | Gap Description | Original Engineering Solution | Priority | Effort / Risk |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **Saudi ZATCA Phase 2 E-Invoicing Ready** | webook / Event.sa comply with ZATCA tax invoice regulations. | `COMPLETE_AND_VERIFIED` (in data model) | Order invoices compute 15% VAT in halalas and store organization VAT numbers. | Ensure organizer invoice download includes the mandatory ZATCA TLV Base64 QR code representation. | **P1** | Med / Low |
| **Strict Per-Event Pricing Integrity** | Competitors force high annual subscriptions or hidden platform fees. | `COMPLETE_AND_VERIFIED` | B2C (SAR 49, 149, 449, 899 VAT incl.) and B2B (SAR 499, 1,499, 3,499) enforced without monthly fees. | Preserve current pricing invariants across all checkout and upgrade endpoints. | **P0** | Low / Low |

---

## 3. Prioritized Action Items for Immediate Autonomous Execution

1. **Item 1 (P0)**: Build global HID Keyboard Wedge scanner listener in `apps/web/src/components/GateScanner.tsx` supporting rapid USB/Bluetooth laser and imager scans without requiring focused input.
2. **Item 2 (P0)**: Author `docs/hardware/qr-scanner-compatibility-guide.md` specifying exact scanner configurations (CR/LF suffixes, baud rates, Bluetooth HID profiles, tested scanner families like Honeywell, Zebra, Inateck, Netum).
3. **Item 3 (P0)**: Implement fine-grained `EventReceptionStaff` model and scoped server-side RBAC guards in `@sharrifna/auth` and `@sharrifna/database`.
4. **Item 4 (P0)**: Implement companion check-in count tracking and partial admission reconciliation in `processAtomicCheckIn`.
5. **Item 5 (P1)**: Add multi-gate live telemetry breakdown matrix in `GateScanner.tsx` and `getEventAttendanceMetrics`.
6. **Item 6 (P1)**: Run automated regression tests and verify 100% clean builds.
