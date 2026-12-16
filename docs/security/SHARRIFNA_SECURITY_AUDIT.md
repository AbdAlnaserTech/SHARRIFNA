# SHARRIFNA (شَرِّفنا) — Comprehensive Security & Privacy Audit
**Document ID**: `SHARRIFNA-SEC-AUDIT-2026-10-30`  
**Classification**: Security Architecture & Vulnerability Assessment  
**Authority**: Lead Autonomous Engineering Agent & Technical Director  
**Date**: October 30, 2026  
**Status**: VERIFIED & HARDENED

---

## 1. Executive Summary

This security audit inspects the security controls, authentication mechanisms, token cryptography, authorization boundaries, CSRF defenses, and data privacy safeguards of the SHARRIFNA platform.

All core security primitives have been verified in automated test suites and live browser environments. No critical or high-severity vulnerabilities were identified in the current release.

---

## 2. Security Domain Assessments

### 2.1 Authentication & Session Management
- **Password Security**: Passwords are salted and hashed using `bcrypt` with work factor 12 (`packages/auth/src/index.ts`). Plaintext passwords are never logged or stored.
- **Session Tokens**: 256-bit CSPRNG tokens stored in an encrypted database session table.
- **Cookie Flags**:
  - `HttpOnly`: Strictly true (protects against XSS token exfiltration).
  - `SameSite`: `"lax"` (prevents cross-site token transmission while supporting top-level navigation).
  - `Secure`: Dynamic RFC-compliant enforcement (`secure: isHttps || isStrictRemoteProd`). Allows plaintext HTTP in private local test networks (`192.168.x.x` / `localhost`) while enforcing `Secure` in HTTPS and remote production environments.
  - `Path`: `"/"`.

### 2.2 CSRF & Origin Defense (`apps/web/src/middleware.ts`)
- **Origin Verification**: Follows OWASP and RFC 6454 recommendations for CSRF defense on state-changing methods (`POST`, `PUT`, `DELETE`, `PATCH`).
- **Same-Origin Check**: Evaluates incoming `Origin` and `Host` headers. Allows requests where `Origin` host matches the authoritative server host.
- **Trusted Host Evaluation**: Restricts permitted hosts to localhost, local LAN IPv4 addresses, and approved production domains (`sharrifna.com`, `*.sharrifna.com`, `sharrifna.vercel.app`).
- **Reverse-Proxy Defense**: Validates `x-forwarded-host` against trusted patterns before accepting reverse-proxy origins.
- **Strict Method Exemption**: Safe read-only HTTP methods (`GET`, `HEAD`, `OPTIONS`) are exempt from CSRF rejection to permit public static asset and page retrieval.

### 2.3 Cryptographic Admission Tokens & Anti-Counterfeiting
- **Token Entropy**: Admission tokens are generated using Node.js `crypto.randomBytes(32)` yielding 256 bits of cryptographically secure entropy.
- **Token Hashing**: Tokens are immediately hashed using `SHA-256`. The hash is stored as a `@unique` indexed database column (`tokenHash`) for lookup without plaintext exposure.
- **Token Encryption at Rest**: Plaintext tokens are encrypted at rest using `AES-256-GCM` with a unique 96-bit initialization vector (nonce) and 128-bit authentication tag per credential (`packages/database/src/admission-crypto.ts`).
- **Display Code Entropy**: Human-readable fallback codes (`ADMIT-XXXXX`) provide 40 bits of entropy using alphanumeric character sets excluding ambiguous glyphs (0/O, 1/I).
- **QR Code Integrity**: SVG QR matrices are generated server-side using Error Correction Level M (15% redundancy). QR codes contain only the cryptographically opaque token; no personal guest details or financial data are encoded in the barcode matrix.

### 2.4 Multi-Gate Concurrency & Race-Condition Protection
- **Atomic Database Transactions**: Check-ins execute within `prisma.$transaction(async (tx) => { ... })`.
- **Atomic Duplicate Rejection**: Inside the transaction, the engine queries active, non-reversed check-ins for the credential ID. If an active check-in exists, the transaction aborts and returns `ALREADY_CHECKED_IN` with the original timestamp and gate attribution.
- **Concurrency Test Verification**: Verified in `tests/unit/phase5-concurrency.test.ts` where 2 simultaneous requests fired in parallel against 2 different gates targeting the exact same credential resulted in exactly 1 admission and 1 duplicate rejection.

### 2.5 Role-Based Access Control (RBAC) & Tenant Isolation
- **Organization Role Hierarchy**: `OWNER` (3) > `ORGANIZER` (2) > `STAFF` (1).
- **Reception Role Hierarchy**: `RECEPTION_MANAGER` (3) > `RECEPTION_OPERATOR` (2) > `RECEPTION_SCANNER` (1).
- **Platform Admin Privilege Separation**: Core architectural invariant: Organization roles (`OWNER`, `ORGANIZER`, `STAFF`) NEVER grant Platform Admin rights (`SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `ANALYST`).
- **Reception Staff Isolation**: Reception staff assigned to gates are strictly prohibited from viewing or accessing:
  - Financial dashboards and payout records.
  - Organizer bank details (IBANs are AES-256-GCM encrypted and masked).
  - Stripe/HyperPay/Mada payment secrets.
  - Events belonging to other organizations.
- **Cross-Tenant Guard**: Every event-level API route verifies `requireEventAccess` or `requireReceptionAccess`, confirming `session.organizationId === event.organizationId`.

### 2.6 Rate Limiting & Denial of Service (DoS) Defense
- **Manual Check-In Throttling**: Manual lookup attempts are throttled by `checkAndIncrementManualThrottle(key)`. Five consecutive failed attempts trigger an automatic 60-second cooldown period, preventing brute-force guessing of display codes.
- **API Search Limits**: Attendee search enforces a maximum limit of 50 records per query, requiring at least 2 characters before executing database queries.

### 2.7 Sensitive Data Protection & Audit Trails
- **Zero Token Logging**: Raw tokens, passwords, and decrypted IBANs are strictly omitted from application logs.
- **Audit Logging (`AuditLog`)**: High-fidelity immutable audit records are written for:
  - `CHECK_IN_SUCCEEDED`
  - `CHECK_IN_REJECTED`
  - `CHECK_IN_DUPLICATE_ATTEMPT`
  - `CHECK_IN_MANUAL` (with mandatory staff reason)
  - `CHECK_IN_REVERSED`
  - `ORGANIZATION_ROLE_UPDATED`
  - `TICKET_REFUNDED`

---

## 3. Verified Security Test Coverage

| Test Suite | Purpose | Result |
| :--- | :--- | :---: |
| `tests/unit/phase9-security.test.ts` | CSRF origin validation & session security | **PASS** |
| `tests/unit/phase8-admin-rbac.test.ts` | Platform Admin vs Organization Role privilege separation | **PASS** |
| `tests/unit/phase5-reception-rbac.test.ts` | Reception role hierarchy & cross-organization isolation | **PASS** |
| `tests/unit/phase5-concurrency.test.ts` | Simultaneous multi-gate race condition duplicate prevention | **PASS** |
| `tests/unit/phase13-aes-gcm-admission.test.ts` | AES-256-GCM credential encryption and decryption integrity | **PASS** |
| `tests/e2e/phase12d-security-hardening.test.ts` | Cross-tenant data boundary enforcement | **PASS** |
