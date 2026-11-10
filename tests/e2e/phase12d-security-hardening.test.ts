import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  createSessionToken,
  validateActiveSession,
  revokeSession,
  createUser,
  createOrganization,
  updateOrganizationMemberRole,
} from "@sharrifna/database";
import {
  RedisRateLimitStore,
  createDefaultRateLimitStore,
  RATE_LIMIT_POLICIES,
  redactSensitiveData,
} from "@sharrifna/shared";
import { getAllowedOrigins, getClientIp, isSameOriginRequest, isTrustedHost } from "../../apps/web/src/middleware";

describe("Phase 12D: Security Hardening, Observability, and Operational Resilience", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  // ==========================================
  // 1. ACTIVE SESSION SECURITY & LIFECYCLE
  // ==========================================
  describe("1. Active Session Security & Lifecycle", () => {
    it("validates a healthy active session token with live organization membership", async () => {
      const user = await createUser({
        email: `sec.user.${Date.now()}@sharrifna.sa`,
        password: "StrongPassword123!",
        fullName: "Security Test User",
      });

      const org = await createOrganization({
        name: "Security Test Org",
        userId: user.id,
      });

      const token = createSessionToken({
        userId: user.id,
        organizationId: org.id,
        role: "OWNER",
      });

      const result = await validateActiveSession(token);
      expect(result.valid).toBe(true);
      expect(result.session?.userId).toBe(user.id);
      expect(result.session?.organizationId).toBe(org.id);
      expect(result.session?.role).toBe("OWNER");
    });

    it("rejects malformed session tokens deterministically", async () => {
      const result = await validateActiveSession("invalid-token-string-xyz");
      expect(result.valid).toBe(false);
      expect(result.error).toBe("INVALID_TOKEN");
    });

    it("rejects tokens with forged or tampered signatures", async () => {
      const token = createSessionToken({
        userId: "usr_test",
        organizationId: "org_test",
        role: "ADMIN",
      });

      // Tamper signature
      const tampered = token.slice(0, -6) + "badbad";
      const result = await validateActiveSession(tampered);
      expect(result.valid).toBe(false);
      expect(result.error).toBe("INVALID_TOKEN");
    });

    it("rejects expired session tokens deterministically with EXPIRED_TOKEN code", async () => {
      const expiredToken = createSessionToken({
        userId: "usr_test",
        organizationId: "org_test",
        role: "ADMIN",
        expiresInMs: -1000,
      });

      const result = await validateActiveSession(expiredToken);
      expect(result.valid).toBe(false);
      expect(result.error).toBe("EXPIRED_TOKEN");
    });

    it("invalidates logged out sessions immediately with SESSION_REVOKED", async () => {
      const user = await createUser({
        email: `logout.user.${Date.now()}@sharrifna.sa`,
        password: "StrongPassword123!",
        fullName: "Logout Test User",
      });

      const token = createSessionToken({
        userId: user.id,
        role: "MEMBER",
      });

      // Revoke on logout
      revokeSession(token);

      const result = await validateActiveSession(token);
      expect(result.valid).toBe(false);
      expect(result.error).toBe("SESSION_REVOKED");
    });

    it("blocks disabled or suspended user accounts with USER_DISABLED", async () => {
      const user = await createUser({
        email: `suspended.user.${Date.now()}@sharrifna.sa`,
        password: "StrongPassword123!",
        fullName: "Suspended Test User",
      });

      // Mark user suspended in memory / database
      (user as any).isSuspended = true;

      const token = createSessionToken({
        userId: user.id,
        role: "OWNER",
      });

      const result = await validateActiveSession(token);
      expect(result.valid).toBe(false);
      expect(result.error).toBe("USER_DISABLED");
    });

    it("blocks sessions for deleted users with USER_NOT_FOUND", async () => {
      const token = createSessionToken({
        userId: "usr_non_existent_deleted_999",
        role: "OWNER",
      });

      const result = await validateActiveSession(token);
      expect(result.valid).toBe(false);
      expect(result.error).toBe("USER_NOT_FOUND");
    });

    it("enforces dynamic role downgrade immediately without retaining stale elevated role", async () => {
      const user = await createUser({
        email: `downgrade.${Date.now()}@sharrifna.sa`,
        password: "StrongPassword123!",
        fullName: "Downgrade Test User",
      });

      const org = await createOrganization({
        name: "Downgrade Org",
        userId: user.id,
      });

      // Token was issued when user claimed OWNER
      const token = createSessionToken({
        userId: user.id,
        organizationId: org.id,
        role: "OWNER",
      });

      // Downgrade user membership in database to STAFF
      await updateOrganizationMemberRole(org.id, user.id, "STAFF");

      const result = await validateActiveSession(token);
      expect(result.valid).toBe(true);
      // Active database role must override stale token claim
      expect(result.session?.role).toBe("STAFF");
    });

    it("strips stale elevated platform role if not present on active database user", async () => {
      const user = await createUser({
        email: `platform.claim.${Date.now()}@sharrifna.sa`,
        password: "StrongPassword123!",
        fullName: "Platform Claim User",
      });

      // Normal user does not have PLATFORM_ADMIN in database
      (user as any).platformRole = null;

      // Old or forged token claims PLATFORM_ADMIN
      const token = createSessionToken({
        userId: user.id,
        role: "OWNER",
        platformRole: "PLATFORM_ADMIN",
      });

      const result = await validateActiveSession(token);
      expect(result.valid).toBe(true);
      // Database is authoritative: platformRole must be null
      expect(result.session?.platformRole).toBeNull();
    });
  });

  // ==========================================
  // 2. PRODUCTION RATE LIMITING & NAMESPACE ISOLATION
  // ==========================================
  describe("2. Production Rate Limiting & Namespace Isolation", () => {
    it("uses sharrifna_prod_rl namespace automatically in production mode", () => {
      process.env.APP_ENV = "production";
      process.env.NODE_ENV = "production";

      const store = new RedisRateLimitStore();
      expect((store as any).namespace).toBe("sharrifna_prod_rl");
    });

    it("uses sharrifna_staging_rl namespace in staging mode", () => {
      process.env.APP_ENV = "staging";
      process.env.NODE_ENV = "development";

      const store = new RedisRateLimitStore();
      expect((store as any).namespace).toBe("sharrifna_staging_rl");
    });

    it("fails closed in production if RATE_LIMIT_STORE=REDIS but Upstash credentials are missing", () => {
      process.env.APP_ENV = "production";
      process.env.NODE_ENV = "production";
      process.env.RATE_LIMIT_STORE = "REDIS";
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;

      expect(() => createDefaultRateLimitStore()).toThrow("REDIS_RATE_LIMITER_UNAVAILABLE");
    });

    it("verifies production rate limit category policies", () => {
      expect(RATE_LIMIT_POLICIES.AUTH.maxRequests).toBe(5);
      expect(RATE_LIMIT_POLICIES.AUTH.blockDurationMs).toBe(5 * 60 * 1000);
      expect(RATE_LIMIT_POLICIES.MANUAL_CODE.maxRequests).toBe(10);
      expect(RATE_LIMIT_POLICIES.SCANNER_CHECK_IN.maxRequests).toBe(300);
      expect(RATE_LIMIT_POLICIES.WEBHOOKS.maxRequests).toBe(200);
    });
  });

  // ==========================================
  // 3. CORS, ORIGIN HARDENING & CLIENT IP RESOLUTION
  // ==========================================
  describe("3. CORS, Origin Hardening & Client IP Resolution", () => {
    it("strictly excludes localhost and unconfirmed custom domains in production mode", () => {
      process.env.APP_ENV = "production";
      process.env.NODE_ENV = "production";

      const origins = getAllowedOrigins();
      expect(origins.has("http://localhost:3000")).toBe(false);
      expect(origins.has("http://127.0.0.1:3000")).toBe(false);
      // Custom apex domain remains pending owner confirmation, not assumed
      expect(origins.has("https://sharrifna.sa")).toBe(false);
      expect(origins.has("https://sharrifna.vercel.app")).toBe(true);
    });

    it("permits localhost in development and staging modes", () => {
      process.env.APP_ENV = "staging";
      process.env.NODE_ENV = "development";

      const origins = getAllowedOrigins();
      expect(origins.has("http://localhost:3000")).toBe(true);
      expect(origins.has("https://staging.sharrifna.com")).toBe(true);
    });

    it("resolves client IP from x-real-ip to prevent x-forwarded-for spoofing", () => {
      const mockRequest = {
        headers: new Map([
          ["x-real-ip", "203.0.113.195"],
          ["x-forwarded-for", "198.51.100.1, 10.0.0.1"],
        ]),
      };
      // Helper adapt map to request.headers.get
      const reqAdapter = {
        headers: {
          get: (key: string) => mockRequest.headers.get(key) || null,
        },
      };

      const resolvedIp = getClientIp(reqAdapter);
      expect(resolvedIp).toBe("203.0.113.195");
    });

    it("falls back to leftmost x-forwarded-for IP when x-real-ip is absent", () => {
      const mockRequest = {
        headers: new Map([
          ["x-forwarded-for", "198.51.100.42, 10.0.0.1"],
        ]),
      };
      const reqAdapter = {
        headers: {
          get: (key: string) => mockRequest.headers.get(key) || null,
        },
      };

      const resolvedIp = getClientIp(reqAdapter);
      expect(resolvedIp).toBe("198.51.100.42");
    });

    it("accurately identifies trusted hosts and rejects spoofed domains", () => {
      expect(isTrustedHost("localhost:3000")).toBe(true);
      expect(isTrustedHost("127.0.0.1:3000")).toBe(true);
      expect(isTrustedHost("192.168.43.16:3000")).toBe(true);
      expect(isTrustedHost("sharrifna.vercel.app")).toBe(true);
      expect(isTrustedHost("sharrifna-preview-xyz.vercel.app")).toBe(true);
      expect(isTrustedHost("staging.sharrifna.com")).toBe(true);
      expect(isTrustedHost("sharrifna.sa")).toBe(true);

      // Malicious/attacker domains rejected
      expect(isTrustedHost("evil-hacker.com")).toBe(false);
      expect(isTrustedHost("sharrifna.vercel.app.attacker.com")).toBe(false);
      expect(isTrustedHost("malicious.org:3000")).toBe(false);
    });

    it("validates legitimate same-origin requests across network IP, localhost, and Vercel", () => {
      // 1. LAN Network IP (organizer on mobile / local Wi-Fi)
      const lanReq = {
        url: "http://192.168.43.16:3000/api/v1/auth/signup",
        headers: new Map([
          ["host", "192.168.43.16:3000"],
          ["sec-fetch-site", "same-origin"],
        ]),
      };
      const lanAdapter = {
        url: lanReq.url,
        headers: { get: (k: string) => lanReq.headers.get(k) || null },
      };
      expect(isSameOriginRequest(lanAdapter, "http://192.168.43.16:3000")).toBe(true);

      // 2. Localhost
      const localReq = {
        url: "http://localhost:3000/api/v1/auth/signup",
        headers: new Map([
          ["host", "localhost:3000"],
          ["sec-fetch-site", "same-origin"],
        ]),
      };
      const localAdapter = {
        url: localReq.url,
        headers: { get: (k: string) => localReq.headers.get(k) || null },
      };
      expect(isSameOriginRequest(localAdapter, "http://localhost:3000")).toBe(true);

      // 3. Vercel deployment with reverse-proxy forwarded host
      const vercelReq = {
        url: "http://localhost:3000/api/v1/auth/signup",
        headers: new Map([
          ["host", "localhost:3000"],
          ["x-forwarded-host", "sharrifna.vercel.app"],
          ["x-forwarded-proto", "https"],
        ]),
      };
      const vercelAdapter = {
        url: vercelReq.url,
        headers: { get: (k: string) => vercelReq.headers.get(k) || null },
      };
      expect(isSameOriginRequest(vercelAdapter, "https://sharrifna.vercel.app")).toBe(true);
    });

    it("strictly rejects cross-origin and attacker-forged requests", () => {
      // 1. Cross-site attacker attempting CSRF against local network IP
      const lanReq = {
        url: "http://192.168.43.16:3000/api/v1/auth/signup",
        headers: new Map([
          ["host", "192.168.43.16:3000"],
          ["sec-fetch-site", "cross-site"],
        ]),
      };
      const lanAdapter = {
        url: lanReq.url,
        headers: { get: (k: string) => lanReq.headers.get(k) || null },
      };
      expect(isSameOriginRequest(lanAdapter, "https://evil-attacker.com")).toBe(false);

      // 2. Attacker attempting to inject x-forwarded-host
      const spoofedReq = {
        url: "http://localhost:3000/api/v1/auth/signup",
        headers: new Map([
          ["host", "localhost:3000"],
          ["x-forwarded-host", "evil-attacker.com"],
        ]),
      };
      const spoofedAdapter = {
        url: spoofedReq.url,
        headers: { get: (k: string) => spoofedReq.headers.get(k) || null },
      };
      expect(isSameOriginRequest(spoofedAdapter, "https://evil-attacker.com")).toBe(false);
    });
  });

  // ==========================================
  // 4. LOGGING & SENSITIVE DATA REDACTION
  // ==========================================
  describe("4. Logging & Sensitive Data Redaction", () => {
    it("redacts connection strings, database URLs, Redis URLs, and IBANs", () => {
      const payload = {
        requestId: "req_audit_1",
        database_url: "postgresql://postgres:secretpassword@pooler.supabase.com:6543/postgres",
        direct_url: "postgresql://postgres:secretpassword@db.supabase.com:5432/postgres",
        connection_string: "postgres://user:pass@host/db",
        iban: "SA0380000000608010167519",
        rawPostgresUrl: "postgresql://app:pass@host:5432/sharrifna",
        rawRedisUrl: "rediss://default:token@cluster.upstash.io:6379",
        eventName: "Saudi National Day Gala",
      };

      const sanitized = redactSensitiveData(payload);

      expect(sanitized.requestId).toBe("req_audit_1");
      expect(sanitized.eventName).toBe("Saudi National Day Gala");
      expect(sanitized.database_url).toBe("[REDACTED]");
      expect(sanitized.direct_url).toBe("[REDACTED]");
      expect(sanitized.connection_string).toBe("[REDACTED]");
      expect(sanitized.iban).toBe("[REDACTED]");
      expect(sanitized.rawPostgresUrl).toBe("[REDACTED_DATABASE_URL]");
      expect(sanitized.rawRedisUrl).toBe("[REDACTED_REDIS_URL]");
    });
  });
});
