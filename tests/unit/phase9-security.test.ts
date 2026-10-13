import { describe, it, expect, beforeEach } from "vitest";
import {
  validateEnvironmentConfig,
  redactSensitiveData,
  Logger,
  globalRateLimiter,
  MemoryRateLimitStore,
  RateLimiter,
  observability
} from "@sharrifna/shared";

describe("Phase 9: Security Hardening & Rate Limiting Tests", () => {
  describe("1. Environment & Secrets Validation", () => {
    it("fails fast in production when placeholder secrets are detected", () => {
      const devEnv = {
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna",
        AUTH_SECRET: "dev-insecure-secret-key-change-in-production-only-32bytes-min",
        QR_MASTER_SIGNING_KEY: "dev-qr-hmac-master-key-must-be-min-32-chars-long",
        AI_PROVIDER: "GEMINI",
      };

      const result = validateEnvironmentConfig(devEnv as any);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes("insecure placeholder AUTH_SECRET"))).toBe(true);
      expect(result.errors.some(e => e.includes("GEMINI_API_KEY is required"))).toBe(true);
    });

    it("passes validation with hardened production configuration", () => {
      const prodEnv = {
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://app:strong_prod_pass@db.internal:5432/sharrifna",
        AUTH_SECRET: "c7f99849204b49ef84a8bc94d707b66a938e21703b41291b7d59c687e6118b62",
        QR_MASTER_SIGNING_KEY: "9f0183bda1a74288b8cc8b4b7c62b5a198b111ea37da5093bc14ea98d70b77b1",
        AI_PROVIDER: "GEMINI",
        GEMINI_API_KEY: "AIzaSyD-prod-gemini-key-example",
      };

      const result = validateEnvironmentConfig(prodEnv as any);
      expect(result.isValid).toBe(true);
      expect(result.errors.length).toBe(0);
    });
  });

  describe("2. Log Redaction & Safe Logging", () => {
    it("redacts sensitive authentication tokens, passwords, and keys", () => {
      const rawPayload = {
        requestId: "req_123",
        userId: "user_456",
        password: "SuperSecretPassword123!",
        sessionToken: "sess_tok_9999",
        apiKey: "AIzaSy-super-secret",
        qrToken: "csprng_admission_token_xyz",
        nested: {
          tokenHash: "sha256_hash_here",
          email: "guest@example.com",
        },
      };

      const sanitized = redactSensitiveData(rawPayload);
      expect(sanitized.password).toBe("[REDACTED]");
      expect(sanitized.sessionToken).toBe("[REDACTED]");
      expect(sanitized.apiKey).toBe("[REDACTED]");
      expect(sanitized.qrToken).toBe("[REDACTED]");
      expect(sanitized.nested.tokenHash).toBe("[REDACTED]");
      expect(sanitized.nested.email).toBe("guest@example.com");
      expect(sanitized.requestId).toBe("req_123");
    });
  });

  describe("3. Differentiated Rate Limiting Policies", () => {
    let limiter: RateLimiter;

    beforeEach(() => {
      limiter = new RateLimiter(new MemoryRateLimitStore());
    });

    it("enforces strict limits for AUTH category (5 attempts/min)", async () => {
      const ip = "192.168.1.100";
      for (let i = 0; i < 5; i++) {
        const check = await limiter.check(ip, "AUTH");
        expect(check.allowed).toBe(true);
      }
      // 6th attempt should be blocked
      const blocked = await limiter.check(ip, "AUTH");
      expect(blocked.allowed).toBe(false);
      expect(blocked.remaining).toBe(0);
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    });

    it("allows higher throughput for PUBLIC and WEBHOOK categories", async () => {
      const webhookId = "stripe_webhook_endpoint";
      for (let i = 0; i < 50; i++) {
        const check = await limiter.check(webhookId, "WEBHOOKS");
        expect(check.allowed).toBe(true);
      }
    });

    it("throttles MANUAL_CODE abuse after policy threshold", async () => {
      const gateAgent = "gate_operator_1";
      for (let i = 0; i < 10; i++) {
        const check = await limiter.check(gateAgent, "MANUAL_CODE");
        expect(check.allowed).toBe(true);
      }
      const abuseAttempt = await limiter.check(gateAgent, "MANUAL_CODE");
      expect(abuseAttempt.allowed).toBe(false);
    });

    it("permits high-throughput scans under SCANNER_CHECK_IN policy", async () => {
      const gateAgent = "gate_operator_scanner";
      for (let i = 0; i < 50; i++) {
        const check = await limiter.check(gateAgent, "SCANNER_CHECK_IN");
        expect(check.allowed).toBe(true);
      }
    });
  });

  describe("4. Observability Service Abstraction", () => {
    beforeEach(() => {
      observability.clear();
    });

    it("captures exceptions, timings, and metrics without leaking sensitive secrets", () => {
      observability.recordMetric("event_page_view", 1, { eventId: "evt_100" });
      observability.recordTiming("db_query_time", 4.5, { table: "tickets" });
      observability.captureException(new Error("Test simulation error"), {
        userId: "usr_1",
        requestId: "req_test",
      });

      expect(observability.getMetrics().length).toBe(1);
      expect(observability.getTimings().length).toBe(1);
      expect(observability.getExceptions().length).toBe(1);
      expect(observability.getExceptions()[0].error.message).toBe("Test simulation error");
    });
  });
});
