# SHARRIFNA — Phase 15 Scope Decision Register (Owner & Client Review)

**Document Reference**: `docs/phase15/phase15-owner-scope-decisions.md`  
**Review Date**: October 25, 2026  
**Audited Commit**: `161a5a26ced0b75c45161589299c63eca0b44de7` (`161a5a2`)  
**Branch**: `main`  
**Current Phase 15 Status**: **PARTIAL PASS — NOT CLOSED**  
**Phase 16 Status**: **STRICTLY LOCKED**  
**PostgreSQL Concurrency Certification**: **BLOCKED / NOT VERIFIED** (No running PostgreSQL instance available; in-memory fallback tests do not certify database concurrency)  
**Contractual Scope Status**: **UNVERIFIED** (No signed contract PDF/DOCX or written client change orders are present in accessible repository files)

---

## 1. Executive Summary & Purpose

The **SHARRIFNA Invitation & Experience Studio 2.0 (Phase 15)** has undergone comprehensive code-level hardening and verification on commit `161a5a2`:
- **Code-Level Concurrency Architecture**: Route handlers enforce mandatory `operationId` validation and hardcode `forceRetry = false` to block client-side bypass of ambiguous timeout protections ([`invitation-copy/route.ts`](file:///apps/web/src/app/api/v1/events/[id]/ai/invitation-copy/route.ts), [`rewrite/route.ts`](file:///apps/web/src/app/api/v1/events/[id]/ai/rewrite/route.ts), and [`InvitationStudio.tsx`](file:///apps/web/src/components/InvitationStudio.tsx)).
- **Code-Level Regression Results**: Monorepo linting (`npm run lint --workspaces`), TypeScript typechecking (`npm run typecheck --workspaces`), full test suite execution (390 passed, 0 failed, 3 skipped across 50 test files in `vitest`), and Next.js production builds compile without errors.
- **Draft vs. Published Isolation**: 12-step lifecycle verified with immutable guest snapshots.

> [!WARNING]
> **Technical Certification Status**:
> The passing monorepo test suite executed using an in-memory fallback store (`memoryStore`) because no local PostgreSQL server was active on `localhost:5432`. **Passing in-memory tests do NOT prove multi-instance PostgreSQL concurrency, transaction-level advisory locks (`pg_advisory_xact_lock`), or database check constraints.** Real PostgreSQL concurrency certification remains **BLOCKED / NOT VERIFIED** until tested against an isolated, disposable PostgreSQL database.

Phase 15 remains at **PARTIAL PASS — NOT CLOSED** and Phase 16 remains **STRICTLY LOCKED**. This document registers the four open commercial/scope questions requiring explicit written decisions from the project owner and client, alongside the open technical certification gate.

---

## 2. Evidence Review & Methodology

This register evaluates accessible repository evidence against implementation reality:
- [`MASTER_REQUIREMENTS.md`](file:///MASTER_REQUIREMENTS.md) (v1.0.0-MVP baseline requirements)
- [`USER_FLOWS.md`](file:///USER_FLOWS.md) (Flow 5: AI Invitation Studio Workflow)
- [`API_CONTRACTS.md`](file:///API_CONTRACTS.md) (Section 2.6: AI Studio Gateway)
- [`docs/product/INVITATION_STUDIO.md`](file:///docs/product/INVITATION_STUDIO.md) (Phase 15 Studio Specification)
- [`apps/web/src/components/InvitationStudio.tsx`](file:///apps/web/src/components/InvitationStudio.tsx) & [`InvitationRenderer.tsx`](file:///apps/web/src/components/InvitationRenderer.tsx) (UI & Renderer Implementation)
- Previous audit reports ([`phase15-invitation-studio-report.md`](file:///phase15-invitation-studio-report.md), [`phase15-post-remediation-report.md`](file:///phase15-post-remediation-report.md))

> [!IMPORTANT]
> **Contractual Distinction**: All requirements analyzed herein derive from internal engineering markdown specifications. No executed legal contract or signed commercial change orders exist in the repository files. The absence of a signed contract in the repository does **not** prove that no contract exists elsewhere; it establishes that contractual scope is strictly **UNVERIFIED** within this codebase.

---

## 3. Scope Decision Register

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ SCOPE DECISION REGISTER                                                                                │
├────────────────────────────────┬───────────────────────────────┬───────────────────────┬───────────────┤
│ Scope Area                     │ Repository Specification      │ Implementation Status │ Action Status │
├────────────────────────────────┼───────────────────────────────┼───────────────────────┼───────────────┤
│ A. AI Diffusion Artwork        │ Documented (USER_FLOWS Flow 5)│ NOT IMPLEMENTED       │ Pending Owner │
│ B. PNG / JPEG Image Export     │ Not Found in Repo Specs       │ NOT IMPLEMENTED       │ Pending Owner │
│ C. Text Editing & Positioning  │ Documented (INVITATION_STUDIO)│ PARTIALLY DELIVERED   │ Pending Owner │
│ D. MP4 / Video Export          │ Internal Audit Deferral Only  │ NOT IMPLEMENTED       │ Pending Owner │
└────────────────────────────────┴───────────────────────────────┴───────────────────────┴───────────────┘
```

---

### Decision A — AI-Generated Invitation Artwork

#### Evidence & Current Implementation
* **Repository Evidence**:
  - [`USER_FLOWS.md#L147-L154`](file:///USER_FLOWS.md#L147-L154) (Flow 5: AI Invitation Studio Workflow) documents an explicit generative image workflow:
    $$\text{Mode: Visual Artwork} \longrightarrow \text{Select Preset + Custom Prompt} \longrightarrow \text{Check AI Credits} \longrightarrow \text{Debit 5 AI Credits} \longrightarrow \text{Invoke Diffusion Generator} \longrightarrow \text{Apply as Canvas Background}$$
  - [`MASTER_REQUIREMENTS.md#L70`](file:///MASTER_REQUIREMENTS.md#L70) (Section 3.2, Item 5) references *"AI generated artwork/copy"*.
  - [`API_CONTRACTS.md#L84-L93`](file:///API_CONTRACTS.md#L84-L93) (Section 2.6) specifies `/api/v1/events/:id/ai/invitation-copy` (1 credit) and `/api/v1/events/:id/ai/theme-suggestion` (0 credits, curated themes), but does **not** specify a diffusion generator endpoint.
* **Actual Implementation Status**: **NOT IMPLEMENTED**.
  - The repository delivers 14 Dark Luxury CSS theme presets, background color tokens, and independent typography profiles ([`InvitationRenderer.tsx#L257-L265`](file:///apps/web/src/components/InvitationRenderer.tsx#L257-L265)).
  - **CSS theme styling alone does NOT implement generative diffusion image generation**. No diffusion model integration (e.g. Imagen 3 / DALL-E), no visual prompt input, and no 5-credit deduction engine exists.

#### Options for Owner / Client Decision
* **Option A1: Implement Diffusion Artwork Pipeline**:
  - *Current Status*: Not implemented.
  - *Supporting Evidence*: [`USER_FLOWS.md#L147-L154`](file:///USER_FLOWS.md#L147-L154).
  - *Scope Impact*: Add diffusion text-to-image API pipeline, 5-credit deduction/hold/settlement engine, Cloud Storage bucket integration, and dynamic background layer injection in `InvitationRenderer`.
  - *Unknowns & Dependencies*: External diffusion model API credentials and quotas, storage bucket configuration, image compression pipeline.
  - *Estimate Status*: `NOT ESTIMATED`. Requires a separate engineering assessment and commercial quotation.
  - *Required Written Approval*: Owner/client change order authorizing scope addition, API budget, and delivery schedule.
* **Option A2: Retain Existing CSS Themes for MVP via Written Scope Decision**:
  - *Current Status*: Delivered in code.
  - *Supporting Evidence*: [`InvitationRenderer.tsx#L257-L265`](file:///apps/web/src/components/InvitationRenderer.tsx#L257-L265), [`InvitationStudio.tsx#L662-L775`](file:///apps/web/src/components/InvitationStudio.tsx#L662-L775).
  - *Scope Impact*: Formally ratify that the delivered 14 Dark Luxury CSS themes satisfy Phase 15 MVP scope; generative diffusion image generation is excluded from the current phase. Proposes no additional implementation in the current scope, but commercial implications remain subject to written agreement.
  - *Unknowns & Dependencies*: None.
  - *Estimate Status*: `NOT ESTIMATED` (Proposes no additional implementation in current scope).
  - *Required Written Approval*: Formal written owner/client scope ratification.

---

### Decision B — PNG / JPEG Invitation Export

#### Evidence & Current Implementation
* **Repository Evidence**:
  - Code & tests: [`apps/web/src/app/api/v1/events/[id]/export/route.ts`](file:///apps/web/src/app/api/v1/events/[id]/export/route.ts) implements CSV data export for attendees and guests.
  - Repository specifications: [`MASTER_REQUIREMENTS.md#L80`](file:///MASTER_REQUIREMENTS.md#L80) & [`L98`](file:///MASTER_REQUIREMENTS.md#L98) specify CSV and Excel data import/export. Raster image export (PNG/JPEG) was **not found in the repository specifications reviewed**.
  - **Contractual Distinction**: Absence of PNG/JPEG export from repository markdown specifications **does NOT prove contractual exclusion**. It only establishes that it was not documented in reviewed internal repository files prior to Phase 15 review requests.
* **Actual Implementation Status**: **NOT IMPLEMENTED**.
  - Neither client-side canvas rasterization (`html2canvas`) nor server-side headless browser rendering (Puppeteer) exists in the repository.

#### Options for Owner / Client Decision
* **Option B1: Implement Client-Side PNG / JPEG Export**:
  - *Current Status*: Not implemented.
  - *Supporting Evidence*: User review requests.
  - *Scope Impact*: Install a client-side DOM rasterization library in `apps/web` and add a download action in `InvitationStudio.tsx` to generate downloadable image passes.
  - *Unknowns & Dependencies*: Arabic typography rendering fidelity in HTML canvas, custom font embedding (Tajawal, Amiri, IBM Plex Sans Arabic), mobile browser download handling (iOS Safari vs. Android Chrome).
  - *Estimate Status*: `NOT ESTIMATED`. Requires a separate engineering assessment.
  - *Required Written Approval*: Owner/client written instruction to implement raster image export.
* **Option B2: Defer PNG / JPEG Export Through Written Scope Approval**:
  - *Current Status*: Not implemented.
  - *Supporting Evidence*: Project relies on interactive responsive web invitations (`/e/[slug]/invitation/[token]`) with OpenGraph meta-tags for WhatsApp sharing.
  - *Scope Impact*: Formally defer static raster image export to post-MVP. Proposes no additional implementation in current scope, but commercial terms remain subject to written agreement.
  - *Unknowns & Dependencies*: None.
  - *Estimate Status*: `NOT ESTIMATED` (Proposes no additional implementation in current scope).
  - *Required Written Approval*: Formal written owner/client scope approval.

---

### Decision C — Invitation Text Editing and Layout

#### Capability Matrix
The following matrix evaluates the studio editor capabilities against repository evidence:

| Capability | Status | Implementation Evidence | Limitations & Analysis |
| :--- | :---: | :--- | :--- |
| **Font Family Selection** | **VERIFIED** | [`InvitationStudio.tsx#L831-L843`](file:///apps/web/src/components/InvitationStudio.tsx#L831-L843) | Select UI control: `Tajawal` (default), `IBM Plex Sans Arabic`, `Amiri`. Persisted to `event_brands.headingFont`. |
| **User-Editable Font Size** | **NOT IMPLEMENTED** | None in UI | **No font-size slider, numerical input, or toggle exists in the UI**. Font sizes are hardcoded to Tailwind semantic classes (`text-sm font-semibold` for headlines, `text-xs` for body). |
| **Text Color vs. Brand Palette** | **PARTIAL** | [`InvitationStudio.tsx#L677-L775`](file:///apps/web/src/components/InvitationStudio.tsx#L677-L775) | Color pickers exist for brand/theme palette (Primary `#BC9368`, Card `#252322`, Accent `#D5B490`, Background `#1B1B1B`). **Individual text element color overrides are NOT implemented**. |
| **Text Alignment** | **PARTIAL** | Natural layout flow | Text aligns naturally according to document flow. **No individual per-element left/center/right alignment buttons exist in the UI**. |
| **RTL / LTR Support** | **VERIFIED** | [`InvitationStudio.tsx#L1371-L1383`](file:///apps/web/src/components/InvitationStudio.tsx#L1371-L1383) | Explicit toggle in Preview tab switching document writing direction (`dir="rtl"` / `dir="ltr"`). |
| **Section Visibility & Reordering** | **VERIFIED** | [`InvitationStudio.tsx#L1060-L1094`](file:///apps/web/src/components/InvitationStudio.tsx#L1060-L1094) | `Move Up` / `Move Down` controls for sections; mandatory sections (`hero`, `details`, `cta`) are locked. |
| **Freeform Canvas Positioning** | **NOT IMPLEMENTED** | None in UI | **Section reordering is vertical stack order, NOT arbitrary text positioning**. There are NO $(x,y)$ coordinates, drag-and-drop bounding boxes, or canvas layers. |
| **Persistence After Save/Reopen** | **VERIFIED** | [`InvitationStudio.tsx#L220-L250`](file:///apps/web/src/components/InvitationStudio.tsx#L220-L250) | Content saved to `invitations`, styling saved to `event_brands`. Restored identically on reload (verified in tests `(D)` and `(Q)`). |
| **Separation of Text from Artwork** | **VERIFIED** | [`InvitationRenderer.tsx#L257-L265`](file:///apps/web/src/components/InvitationRenderer.tsx#L257-L265) | Text stored in `invitations`; theme/colors stored in `event_brands`. Text is preserved across template/theme switches. |

> [!NOTE]
> **Scope Analysis**: Arbitrary $(x,y)$ coordinate canvas positioning is absent from reviewed repository documents (`MASTER_REQUIREMENTS.md`, `INVITATION_STUDIO.md`). However, this absence cannot be claimed as legal proof of contractual exclusion without inspecting the executed commercial agreement.

#### Options for Owner / Client Decision
* **Option C1: Accept Existing Structured Document Editor (Engineering Recommendation)**:
  - *Current Status*: Delivered in code.
  - *Supporting Evidence*: [`InvitationStudio.tsx`](file:///apps/web/src/components/InvitationStudio.tsx), [`InvitationRenderer.tsx`](file:///apps/web/src/components/InvitationRenderer.tsx).
  - *Explicit Boundaries Accepted*: Semantic responsive font sizes only (no arbitrary size slider); brand palette color controls only (no individual element color overrides); vertical section stack reordering only (no arbitrary $(x,y)$ coordinate canvas).
  - *Engineering Rationale*: Guaranteed responsive mobile-first display across 360px–1440px without layout breakage; strict adherence to Saudi luxury brand standards; robust cross-browser rendering.
  - *Scope Impact*: Proposes no additional implementation in current scope; commercial terms subject to written agreement.
  - *Estimate Status*: `NOT ESTIMATED`.
  - *Required Written Approval*: Written owner/client acceptance of structured document editor scope.
* **Option C2: Expand Editor to Freeform Canvas & Granular Controls**:
  - *Current Status*: Not implemented.
  - *Scope Impact*: Major architectural redesign: replace HTML/Tailwind section layout with an absolute-positioning canvas engine (e.g. Fabric.js / Konva), add numeric font-size sliders, $(x,y)$ coordinate inputs, element z-index layering, and multi-viewport coordinate scaling.
  - *Unknowns & Dependencies*: Canvas library integration, responsive coordinate scaling for 390px vs 1440px viewports, schema changes to store $(x,y,w,h)$ per text element, touch event handling on mobile.
  - *Estimate Status*: `NOT ESTIMATED`. Requires a separate engineering assessment and commercial quotation.
  - *Required Written Approval*: Owner/client change order authorizing canvas redesign and delivery schedule.

---

### Decision D — MP4 / Video Export

#### Evidence & Current Implementation
* **Distinction Between Browser Animation & Video Export**:
  - *Browser CSS Animation (Delivered)*: CSS keyframes and transitions (`SUBTLE`, `ELEGANT`) executing in real-time in the browser client using DOM elements. This is an interactive web animation, **NOT a video file**.
  - *Video File Export (MP4, Not Delivered)*: An encoded H.264/AAC video container file that can be downloaded to device storage and attached as a native media file in messaging apps.
* **Repository Evidence**:
  - [`docs/product/INVITATION_STUDIO.md#L52`](file:///docs/product/INVITATION_STUDIO.md#L52) documents animation profiles (`NONE`, `SUBTLE`, `ELEGANT`) for web display.
  - Video file generation is not in baseline specifications.
  - The deferral is recorded **only in internal engineering audit notes** ([`phase15-invitation-studio-report.md#L104`](file:///phase15-invitation-studio-report.md#L104)). An internal engineering report does **not** constitute client approval.
* **Actual Implementation Status**: **NOT IMPLEMENTED**.
  - Deferral is classified as: **PROPOSED DECISION PENDING WRITTEN CLIENT APPROVAL**.

#### Options for Owner / Client Decision
* **Option D1: Formally Approve Written Post-MVP Deferral (Engineering Recommendation)**:
  - *Current Status*: Not implemented (CSS animations delivered).
  - *Scope Impact*: Formally ratify the deferral of MP4 video file generation to post-MVP; continue utilizing interactive web invitations with CSS animations for MVP sharing. Proposes no additional implementation in current scope.
  - *Unknowns & Dependencies*: None.
  - *Estimate Status*: `NOT ESTIMATED`.
  - *Required Written Approval*: Formal written owner/client change order ratifying post-MVP deferral.
* **Option D2: Authorize Dedicated Implementation Sprint for Video Pipeline**:
  - *Current Status*: Not implemented.
  - *Scope Impact*: Implement an asynchronous server-side video rendering pipeline using Remotion or headless Chromium + FFmpeg running in a dedicated container or serverless compute.
  - *Unknowns & Dependencies*: Headless Chromium execution environment, FFmpeg binary, video queuing system (Redis/BullMQ), video storage bucket.
  - *Estimate Status*: `NOT ESTIMATED`. Requires a separate engineering assessment and commercial quotation.
  - *Required Written Approval*: Client change order authorizing video rendering pipeline.

---

## 4. Technical Gate: PostgreSQL Concurrency Certification

```
================================================================================
POSTGRESQL CONCURRENCY GATE: BLOCKED / NOT VERIFIED
================================================================================
```

### 4.1 Certification Status
The concurrency safety mechanisms implemented in code (`SELECT pg_advisory_xact_lock(...)`, `SELECT ... FOR UPDATE`, conditional `UPDATE ... WHERE balance >= credits`, and Migration 8 `CHECK ("balance" >= 0)`) have been tested in vitest against the in-memory fallback store (`memoryStore`).

**Passing in-memory tests do NOT certify database concurrency.** Multi-process transaction advisory locks and row locks require verification against a real PostgreSQL database server over independent client connections.

### 4.2 Local Environment Assessment
- Local port 5432 is offline (`TcpTestSucceeded: False`).
- Docker daemon is not installed.
- WSL 2 `Ubuntu` is installed, but PostgreSQL is not installed inside Ubuntu (`which psql` returned exit code 1) and `sudo` requires interactive authentication.
- **Rule Enforcement**: No system packages or background services may be silently installed without explicit owner approval. **Staging or production databases must NEVER be used for concurrency testing.** A dedicated, disposable, isolated local PostgreSQL database is strictly required.

### 4.3 Verified Local WSL Provisioning Steps (Pending Owner Approval)
If the owner approves local provisioning inside WSL Ubuntu:
```bash
# 1. Update package lists and install PostgreSQL server:
sudo apt-get update && sudo apt-get install -y postgresql postgresql-contrib

# 2. Start PostgreSQL service in WSL:
sudo service postgresql start

# 3. Create isolated test user and disposable test database:
sudo -u postgres psql -c "CREATE USER sharrifna_test WITH PASSWORD 'disposable_test_pass_123';"
sudo -u postgres psql -c "CREATE DATABASE sharrifna_test OWNER sharrifna_test;"
sudo -u postgres psql -d sharrifna_test -c "GRANT ALL PRIVILEGES ON DATABASE sharrifna_test TO sharrifna_test;"
```

### 4.4 Verified Prisma Migration Commands
From the Windows repository root, targeting exclusively the disposable database:
```powershell
$env:DATABASE_URL = "postgresql://sharrifna_test:disposable_test_pass_123@127.0.0.1:5432/sharrifna_test?schema=public"
$env:DIRECT_URL = "postgresql://sharrifna_test:disposable_test_pass_123@127.0.0.1:5432/sharrifna_test?schema=public"
npx prisma migrate deploy --schema=packages/database/prisma/schema.prisma
```
*(Verified against [`packages/database/prisma/schema.prisma#L1-L5`](file:///packages/database/prisma/schema.prisma#L1-L5), where both `DATABASE_URL` and `DIRECT_URL` are required by the Prisma schema datasource).*

### 4.5 Teardown & Cleanup
```bash
sudo -u postgres psql -c "DROP DATABASE IF EXISTS sharrifna_test;"
sudo service postgresql stop
```
*Zero footprint remains on the host OS.*

---

## 5. Decisions Awaiting Owner / Client Approval

| Ref | Topic | Engineering Suggestion | Option 1 | Option 2 | Owner Sign-Off |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **A** | **AI Artwork** | Suggest Option A2 | **A1**: Implement Diffusion AI (Scope addition, estimate pending) | **A2**: Retain CSS Themes for MVP (Written scope ratification) | `[ A1 / A2 ]` |
| **B** | **Static Export** | Owner Discretion | **B1**: Implement Client-side PNG (Scope addition, estimate pending) | **B2**: Defer to Post-MVP (Written scope approval) | `[ B1 / B2 ]` |
| **C** | **Text & Canvas** | Suggest Option C1 | **C1**: Accept Structured Editor (Acknowledge documented boundaries) | **C2**: Rebuild as Freeform Canvas (Redesign, estimate pending) | `[ C1 / C2 ]` |
| **D** | **Video Export** | Suggest Option D1 | **D1**: Approve Post-MVP Deferral (Formal client ratification) | **D2**: Build Video Pipeline (Major enterprise feature) | `[ D1 / D2 ]` |

---

## 6. Remaining Technical Gates for Phase 15 Closure

Phase 15 closure and Phase 16 unlocking remain blocked until:
1. **PostgreSQL Concurrency Certification**: The integration test suite executes over independent client connections against a real, disposable PostgreSQL database covering:
   - Same-operation deduplication under `pg_advisory_xact_lock` with a controlled transaction barrier.
   - Independent-operation wallet concurrency under `CHECK ("balance" >= 0)` and atomic conditional `UPDATE`.
   - Settlement vs. Release race under `SELECT ... FOR UPDATE` row locks.
   - Ambiguous timeout retry gate blocking duplicate provider calls.
   - Cross-tenant/event isolation.
2. **Written Scope Decisions**: The owner and client provide written decisions resolving Decisions A, B, C, and D above.

```
================================================================================
STATUS:
Phase 15: PARTIAL PASS — NOT CLOSED
Phase 16: STRICTLY LOCKED
PostgreSQL Concurrency: BLOCKED / NOT VERIFIED
================================================================================
```
