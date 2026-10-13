# SHARRIFNA (شَرِّفنا) — Design System Specification
**Document Version:** 1.0.0-MVP  
**Theme:** Dark Luxury + AI Technology + Arabic Elegance + Minimalism  
**Lead Agent:** Agent 1 (UI/UX Product Designer)

---

## 1. Color Palette Tokens

The UI must present as **dark charcoal luxury**, never pure flat `#000000`. Gold is reserved strictly for primary actions, active indicators, and high-value accents—never for long prose.

| Token | Hex Value | Semantic Role & Strict Usage Guidelines |
| :--- | :--- | :--- |
| `--bg-main` | `#1B1B1B` | Primary Canvas / Page Background (Dark Charcoal base). |
| `--bg-header-footer`| `#0C0A0A` | Top Navigation Bars, Bottom Footers, Sticky Nav docks. |
| `--bg-card` | `#252322` | Cards, Modal Surfaces, Dropdown Menus, Drawer Panels. |
| `--bg-card-hover` | `#2F2C2B` | Hover state for elevated cards and list rows. |
| `--border-subtle` | `#5A5759` | Standard structural borders, card dividers, input borders (opacity 40-70%). |
| `--gold-primary` | `#BC9368` | **Primary Brand Gold.** Primary CTA buttons, key icons, selected tabs, active states. |
| `--gold-light` | `#D5B490` | Hover states on primary gold buttons, highlighted badges, luxury borders. |
| `--bronze` | `#977351` | Secondary accents, subtle decorative trim, progress bars. |
| `--bronze-deep` | `#77583B` | Muted tags, disabled gold controls, depth shadows. |
| `--text-primary` | `#FFFFFF` | Crisp White. Headings (H1-H6), primary button text, crucial numerical stats. |
| `--text-secondary` | `#D4D0CD` | Body copy, table cells, secondary captions, form labels. |
| `--text-warm-beige` | `#E4D3C4` | Subtle luxury highlights, quotes, metadata timestamps, badge labels. |
| `--status-success` | `#2ECC71` | Valid Check-in, Payment Success, Confirmed RSVP. |
| `--status-error` | `#E74C3C` | Duplicate QR scan alarm, payment failed, critical errors. |
| `--status-warning` | `#F39C12` | Low ticket inventory warning, pending payments. |

---

## 2. Typography System

### Arabic Fonts (RTL Primary)
- **Primary & Display:** `Tajawal` (Bold / SemiBold / Regular / Medium). Clean, modern, luxury geometric Arabic sans-serif.

### Latin Fonts (LTR Supporting)
- **Primary & Display:** `Inter` (Regular / Medium / SemiBold / Bold). Precise, neutral, and readable across all screen sizes.

### Scale & Hierarchy
- **Display 1 (Hero Title):** `48px` (Mobile) / `72px` (Desktop) | Line height `1.15` | Weight `700`
- **Heading 1:** `36px` / `44px` | Weight `700`
- **Heading 2:** `28px` / `34px` | Weight `600`
- **Heading 3:** `22px` / `28px` | Weight `600`
- **Body Large:** `18px` / `26px` | Weight `400`
- **Body Default:** `15px` / `22px` | Weight `400`
- **Caption / Tiny:** `12px` / `16px` | Weight `500`

---

## 3. UI Components & Interaction States

### 3.1 Buttons
- **Primary CTA (`.btn-gold`):**
  - Background: Gradient `linear-gradient(135deg, #BC9368 0%, #D5B490 100%)`
  - Text: `#0C0A0A` (High-contrast deep black for extreme readability)
  - Hover: Subtle gold glow shadow `box-shadow: 0 4px 20px rgba(188, 147, 104, 0.35)`
- **Secondary Action (`.btn-outline`):**
  - Background: Transparent
  - Border: `1px solid #BC9368`
  - Text: `#D5B490`
  - Hover: Background `rgba(188, 147, 104, 0.1)`
- **Ghost Action (`.btn-ghost`):**
  - Background: Transparent
  - Text: `#D4D0CD`
  - Hover: Background `#252322`, Text `#FFFFFF`

### 3.2 Cards & Containers
- Surface: `#252322`
- Border: `1px solid rgba(90, 87, 89, 0.4)`
- Border Radius:
  - Cards: `16px` (`rounded-2xl`)
  - Modals / Drawers: `24px` (`rounded-3xl`)
  - Badges / Pills: `9999px` (`rounded-full`)

### 3.3 Inputs & Form Controls
- Background: `#1B1B1B`
- Border: `1px solid #5A5759`
- Text: `#FFFFFF`
- Placeholder: `#77583B` / `#5A5759`
- Focus State: Border `#BC9368`, subtle ring `rgba(188, 147, 104, 0.25)`

---

## 4. Bilingual & Directional Layout Engine (RTL / LTR)
- **Logical Tailwind Utilities Only:** Use `ms-` (margin start), `me-` (margin end), `ps-` (padding start), `pe-` (padding end), `text-start`, `text-end`. No hardcoded `ml-` or `mr-`.
- **Direction Attribute:** Bound to root `<html dir="rtl" lang="ar">` with instant dynamic toggle to `<html dir="ltr" lang="en">`.
- **Mirroring:** Chevrons, breadcrumb dividers, back buttons, and stepper progression flip automatically under RTL.
