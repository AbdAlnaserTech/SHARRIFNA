# Architecture & Product Decisions

## Phase 8: Platform Admin Console, Plans, Entitlements & Platform Controls

### 1. Platform Admin Privilege Boundary Separation
- **Context:** Previous phases established organization-level roles (`OWNER`, `ORGANIZER`, `STAFF`). We needed an internal management plane for SHARRIFNA operations.
- **Decision:** Platform administrators are identified via a separate `PlatformRole` enum (`SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `ANALYST`) defined on the `User` model.
- **Enforcement Principle:** Organization roles (`OWNER`, `ORGANIZER`, `STAFF`) strictly do not grant platform admin rights. Platform admin APIs (`/api/v1/admin/*`) reject any requests lacking a valid `PlatformRole` with HTTP 403 Forbidden.

### 2. Data-Driven Plans Catalog & Server-Enforced Entitlements
- **Context:** Feature gating must be flexible and data-driven across consumer (B2C) and business (B2B) segments.
- **Decision:** Plans and entitlements are persisted in `Plan` and `PlanEntitlement` models with standardized feature keys (`MAX_EVENTS`, `MAX_GUESTS_PER_EVENT`, `AI_CREDITS_INCLUDED`, `PREMIUM_TEMPLATES`, `PAID_TICKETS`, etc.).
- **Evaluation Principle:** Code evaluates `checkEntitlement(orgId, featureKey)` or `getUsageLimit(orgId, featureKey)` rather than checking hardcoded plan names.

### 3. Non-Destructive Downgrades
- **Context:** When an organization subscription changes to a lower plan (or expires), historical data must remain secure.
- **Decision:** Lower limits block the creation of new entities beyond the new limit, but never delete, archive, or alter existing events, guests, or historical records.

### 4. Atomic AI Credit Adjustments with Immutable Ledger
- **Context:** Platform admins may need to grant credits (e.g. support, goodwill, onboarding) or make manual deductions.
- **Decision:** All adjustments go through `adjustAICredits` within an atomic database transaction.
- **Safety Invariant:** A deduction is rejected if it would cause the organization's credit balance to drop below zero. Every adjustment generates an immutable `AICreditAdjustment` ledger entry detailing the amount, balance before, balance after, actor, reason, and reference.

### 5. Organization Suspension & Safe Disabling
- **Context:** Misbehaving or disputed organizations must be suspended without data loss.
- **Decision:** When `status` is set to `SUSPENDED`, new event creation, campaign dispatching, and public ticket checkout are locked. All existing records, audit logs, and tickets remain intact.
