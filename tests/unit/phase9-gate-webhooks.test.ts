import { describe, it, expect } from "vitest";
import {
  RateLimiter,
  MemoryRateLimitStore,
  RATE_LIMIT_POLICIES,
  StripeWebhookAdapter,
  MoyasarWebhookAdapter,
  TwilioWebhookAdapter,
} from "@sharrifna/shared";
import crypto from "crypto";

describe("Phase 9 Production Safety Gate Verifications", () => {
  describe("1. Check-In & Scanner Rate Limit Differentiated Policies", () => {
    it("permits high-throughput legitimate scans (10, 50, 100 scans) under SCANNER_CHECK_IN policy", async () => {
      const limiter = new RateLimiter(new MemoryRateLimitStore());
      const operatorId = "gate_operator_fast_lane";

      // 10 scans
      for (let i = 0; i < 10; i++) {
        const check = await limiter.check(operatorId, "SCANNER_CHECK_IN");
        expect(check.allowed).toBe(true);
      }

      // 50 scans total
      for (let i = 10; i < 50; i++) {
        const check = await limiter.check(operatorId, "SCANNER_CHECK_IN");
        expect(check.allowed).toBe(true);
      }

      // 100 scans total
      for (let i = 50; i < 100; i++) {
        const check = await limiter.check(operatorId, "SCANNER_CHECK_IN");
        expect(check.allowed).toBe(true);
      }

      expect(RATE_LIMIT_POLICIES.SCANNER_CHECK_IN.maxRequests).toBe(300);
    });

    it("strictly throttles MANUAL_CODE guessing attempts after 10 tries", async () => {
      const limiter = new RateLimiter(new MemoryRateLimitStore());
      const attackerIp = "192.168.1.55";

      for (let i = 0; i < 10; i++) {
        const check = await limiter.check(attackerIp, "MANUAL_CODE");
        expect(check.allowed).toBe(true);
      }

      const blocked = await limiter.check(attackerIp, "MANUAL_CODE");
      expect(blocked.allowed).toBe(false);
      expect(blocked.remaining).toBe(0);
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    });
  });

  describe("2. Provider-Specific Webhook Verification Adapters", () => {
    it("validates Stripe webhook with timestamp tolerance and SHA256 HMAC", () => {
      const adapter = new StripeWebhookAdapter();
      const secret = "whsec_test_secret_123";
      const payload = JSON.stringify({ id: "evt_stripe_1", type: "payment_intent.succeeded" });
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = crypto.createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");

      const res = adapter.verify({
        rawBody: payload,
        secret,
        headers: { "stripe-signature": `t=${timestamp},v1=${signature}` },
      });

      expect(res.isValid).toBe(true);
      expect(res.normalizedEvent?.provider).toBe("STRIPE");
      expect(res.normalizedEvent?.eventType).toBe("payment_intent.succeeded");
    });

    it("rejects expired Stripe webhook signatures outside tolerance window", () => {
      const adapter = new StripeWebhookAdapter();
      const secret = "whsec_test_secret_123";
      const payload = JSON.stringify({ id: "evt_stripe_old" });
      const oldTimestamp = Math.floor(Date.now() / 1000) - 600; // 10 minutes ago
      const signature = crypto.createHmac("sha256", secret).update(`${oldTimestamp}.${payload}`).digest("hex");

      const res = adapter.verify({
        rawBody: payload,
        secret,
        headers: { "stripe-signature": `t=${oldTimestamp},v1=${signature}` },
      });

      expect(res.isValid).toBe(false);
      expect(res.error).toContain("tolerance");
    });

    it("validates Moyasar webhook with timing-safe HMAC SHA256", () => {
      const adapter = new MoyasarWebhookAdapter();
      const secret = "moyasar_secret_key";
      const payload = JSON.stringify({ id: "moy_pay_1", type: "invoice.paid" });
      const signature = crypto.createHmac("sha256", secret).update(payload).digest("hex");

      const res = adapter.verify({
        rawBody: payload,
        secret,
        headers: { "moyasar-signature": signature },
      });

      expect(res.isValid).toBe(true);
      expect(res.normalizedEvent?.provider).toBe("MOYASAR");
    });
  });
});
