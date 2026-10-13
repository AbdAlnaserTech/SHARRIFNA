# SHARRIFNA (شَرِّفنا) — UI/UX Specification
## Phase 8: Platform Admin Console & Management System

---

### 1. Architectural Scope & Target Personas
The Platform Admin Console serves internal system operators across four distinct role boundaries:
- **SUPER_ADMIN**: Full system control, platform feature flags/emergency settings, administrator permission elevation.
- **ADMIN**: Plan catalog curation, entitlement configuration, manual AI credit adjustments, organization suspension/reactivation.
- **SUPPORT**: User and organization lookup, read-only diagnostic audits, subscription view.
- **ANALYST**: Read-only business intelligence, operational metrics, commerce GMV reports, CSV exports.

> [!IMPORTANT]
> **Privilege Isolation**: Organization workspaces (`/events`, `/dashboard`) and Platform Administration (`/admin`) are strictly isolated. Organization roles (`OWNER`, `ORGANIZER`, `STAFF`) are NEVER granted access to `/admin` unless their user model explicitly possesses an active `PlatformRole`.

---

### 2. Design System & Brand Palette Consistency
The Admin Console strictly complies with SHARRIFNA's **Dark Luxury Brand Identity**:
- **Canvas / Background**: `#1B1B1B` (Dark Charcoal)
- **Navigation / Headers**: `#0C0A0A` (Deep Black Canvas)
- **Surfaces / Cards**: `#252322` (Warm Dark Gray)
- **Primary Accents**: `#BC9368` (Brand Gold)
- **Secondary Accents / Highlights**: `#D5B490` (Light Gold)
- **Typography**: Tajawal for Arabic (RTL native with English fallback via Inter)
- **Status Semantic Feedback**:
  - Active / Confirmed: `#34C759` (Emerald Green)
  - Suspended / Danger: `#FF3B30` (Crimson Red)
  - Pending / Warning: `#FF9500` (Amber Gold)
  - System / Info: `#0A84FF` (Cobalt Blue)

---

### 3. Core Console Views & Navigation Layout (`/admin`)

#### 3.1 Global Header & Sidebar Navigation
- **Header**: Platform brand mark (`SHARRIFNA ADMIN`), current admin profile badge with `platformRole` pill, system health indicator, exit link to main organizer app.
- **Tabs / Navigation Sections**:
  1. **Dashboard** (`نظرة عامة`): High-level KPI summary cards (Users, Orgs, Events, Gross GMV, Platform Fees, Messages, AI invocations).
  2. **Organizations** (`المنظمات`): Searchable, filterable organization table (Status: Active/Suspended, Plan, AI Balance, Members count, Actions: Adjust Credits, Suspend/Reactivate, Assign Plan).
  3. **Users** (`المستخدمون`): Searchable list of registered accounts with verification status, organization memberships count, and platform role assignment modal.
  4. **Plans & Entitlements** (`الباقات والميزات`): Data-driven catalog cards (B2C: Economy 49 SAR, Basic 149 SAR, Pro 399 SAR, Luxury 799 SAR; B2B: Starter 499 SAR, Business 1499 SAR, Pro 2999 SAR, Enterprise).
  5. **AI Credits Ledger** (`رصيد الذكاء الاصطناعي`): Audit trail of all manual and automated credit adjustments with balance-before, balance-after, reason, and admin actor.
  6. **Operational Reports** (`التقارير التشغيلية`): Financial reporting with GMV vs Platform Fee breakdown, CSV export foundation.
  7. **Platform Settings** (`إعدادات المنصة`): Emergency feature flags (maintenance mode, messaging throttle, registration freeze).
  8. **Audit Logs** (`سجل التدقيق`): Immutable event stream of platform changes.

---

### 4. Interactive Workflows & Modals

#### 4.1 AI Credit Adjustment Modal
- **Purpose**: Allow authorized admins (`ADMIN`, `SUPER_ADMIN`) to manually add or deduct AI credits.
- **Controls**:
  - Amount input (Positive integer to grant, negative integer to deduct).
  - Mandatory reason text area (`السبب - إلزامي`).
  - Reference tag (e.g. Support Ticket # or Order #).
  - **Dynamic Preview**: Displays Current Balance $\rightarrow$ Proposed Adjustment $\rightarrow$ Projected New Balance.
  - **Validation Safety**: Blocks submission if projected balance is negative.

#### 4.2 Organization Suspension & Reactivation Modal
- **Purpose**: Freeze an organization's operations (disables checkout and campaign dispatches) without deleting data.
- **Controls**:
  - Current status display.
  - Status selector (`ACTIVE` | `SUSPENDED` | `CLOSED`).
  - Mandatory rationale text area (`سبب تعليق أو تفعيل الحساب`).
  - Confirmation button with destructive action styling.

#### 4.3 Plan Assignment Modal
- **Purpose**: Upgrade or assign a plan tier to an organization.
- **Controls**:
  - Dropdown of available plans (B2C / B2B).
  - Billing mode selector (`PER_EVENT` | `MONTHLY_SUBSCRIPTION` | `CUSTOM_ENTERPRISE`).
  - Optional internal notes.
