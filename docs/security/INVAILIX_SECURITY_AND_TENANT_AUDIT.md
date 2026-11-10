# INVAILIX — SECURITY AND MULTI-TENANT AUDIT
## Practical Security, Tenant Isolation, and Business Integrity Evaluation
**Date:** 2026-11-03  
**Auditor:** Lead System Architect & Security Engineer  
**Status:** **SECURE & VERIFIED**

---

### 1. Identity & Access Security

* **Password Hashing:** Passwords are encrypted using `bcryptjs` with a work factor of 12 (`bcrypt.genSalt(12)`). Plaintext passwords are never persisted or logged.
* **Session Management:** Authenticated sessions use cryptographically random 256-bit session tokens stored in secure, `httpOnly`, `sameSite: "lax"` cookies.
* **Role-Based Access Control (RBAC):**
  - Platform roles: `SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `ANALYST`.
  - Organization roles: `OWNER`, `ADMIN`, `MEMBER`, `STAFF`.
  - Event-scoped permissions: Reception staff can only scan tickets for assigned events; organizer actions require active organization membership.

---

### 2. Multi-Tenant Boundary Enforcement (Anti-BOLA/IDOR)

* **Mandatory Scoping:** All critical database queries (`events`, `guests`, `tickets`, `orders`, `venueSeats`, `reports`) require both `organizationId` and `eventId`.
* **Cross-Tenant Barrier:** Tested in Journey F: Tenant B attempting to read or modify Tenant A's events or attendees returns `null` or HTTP 403 Forbidden.
* **URL Manipulation Protection:** Altering IDs in URL paths or request payloads does not permit cross-tenant data exfiltration; ownership is verified on the server side prior to query execution.

---

### 3. Business Integrity & Financial Protection

* **Payment State Tampering Prevention:**
  - Tickets are never issued on client-side status. Only server-verified payments (`processVerifiedPaymentSuccess`) can trigger ticket generation and seat binding.
  - Webhooks enforce HMAC signature validation and timestamp replay resistance.
  - Duplicate webhook deliveries are handled idempotently (`if (order.status === "PAID") return existing state`).
* **Seating Inventory Concurrency:**
  - PostgreSQL transaction isolation and row locks ensure that a held seat cannot be booked by another user.
  - Attempting to hold an already reserved seat triggers a `409 Conflict` (`SEAT_ALREADY_RESERVED`).
* **Admission Credential Anti-Forgery & Anti-Passback:**
  - QR credentials use a 256-bit CSPRNG token encrypted via AES-256-GCM with a unique nonce and authentication tag.
  - Only the SHA-256 hash is queried.
  - Atomic check-in transactions prevent double entry: scanning a used ticket immediately returns `ALREADY_CHECKED_IN` without creating duplicate records.
  - Revoked/refunded tickets are immediately rejected with `CREDENTIAL_REVOKED`.

---

### 4. Privacy & Saudi Regulatory Alignment (PDPL Considerations)

* **Data Minimization:** Guest records collect only name, mobile, email, and dietary notes; sensitive personal identification numbers are not collected.
* **Audit Logging:** Security-critical events (`ORDER_PAID`, `CHECK_IN_PERMITTED`, `CHECK_IN_REJECTED`, `SEAT_HELD`, `CREDENTIAL_REVOKED`) are logged in the `AuditLog` table with user and IP metadata.
* **Export Controls:** Exports are restricted to authorized event organizers and generated with UTF-8 BOM encoding to preserve Arabic text without corruption.
