import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DEFAULT_PLANS, ENTITLEMENT_KEYS } from "@sharrifna/shared";

describe("Phase 21 Blockers Remediation Suite", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  describe("Commercial Plans Entitlement Reconciliation (Per-Event Single Event Invariant)", () => {
    it("enforces MAX_EVENTS = 1 for all PER_EVENT B2C plans", () => {
      const b2cPlans = DEFAULT_PLANS.filter((p) => p.audienceType === "B2C" && p.billingModel === "PER_EVENT");
      expect(b2cPlans.length).toBeGreaterThanOrEqual(4);

      for (const plan of b2cPlans) {
        expect(plan.entitlements[ENTITLEMENT_KEYS.MAX_EVENTS]).toEqual({
          type: "INTEGER",
          value: 1,
        });
      }
    });

    it("enforces MAX_EVENTS = 1 for all PER_EVENT B2B plans", () => {
      const b2bPerEventPlans = DEFAULT_PLANS.filter((p) => p.audienceType === "B2B" && p.billingModel === "PER_EVENT");
      expect(b2bPerEventPlans.length).toBeGreaterThanOrEqual(3);

      for (const plan of b2bPerEventPlans) {
        expect(plan.entitlements[ENTITLEMENT_KEYS.MAX_EVENTS]).toEqual({
          type: "INTEGER",
          value: 1,
        });
      }
    });

    it("preserves approved prices for all public plans without invention of arbitrary limits", () => {
      const economy = DEFAULT_PLANS.find((p) => p.code === "B2C_ECONOMY");
      const basic = DEFAULT_PLANS.find((p) => p.code === "B2C_BASIC");
      const pro = DEFAULT_PLANS.find((p) => p.code === "B2C_PRO");
      const luxury = DEFAULT_PLANS.find((p) => p.code === "B2C_LUXURY");
      const starter = DEFAULT_PLANS.find((p) => p.code === "B2B_STARTER");
      const business = DEFAULT_PLANS.find((p) => p.code === "B2B_BUSINESS");
      const b2bPro = DEFAULT_PLANS.find((p) => p.code === "B2B_PRO");

      expect(economy?.priceMinor).toBe(4900);
      expect(basic?.priceMinor).toBe(14900);
      expect(pro?.priceMinor).toBe(44900);
      expect(luxury?.priceMinor).toBe(89900);
      expect(starter?.priceMinor).toBe(49900);
      expect(business?.priceMinor).toBe(149900);
      expect(b2bPro?.priceMinor).toBe(349900);

      // Verify guest and credit scale invariants preserved
      expect(economy?.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT].value).toBe(50);
      expect(luxury?.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT].value).toBe(1500);
      expect(business?.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT].value).toBe(1000);
      expect(b2bPro?.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT].value).toBe(3000);
    });
  });

  describe("Health Endpoints Security & Internal Diagnostic Redaction", () => {
    it("redacts internal diagnostics for unauthenticated public callers on /api/health", async () => {
      // Import handler dynamically
      const { GET } = await import("../../apps/web/src/app/api/health/route");

      const publicReq = new Request("http://localhost:3000/api/health", {
        method: "GET",
      });

      const response = await GET(publicReq);
      const data = await response.json();

      // Public caller must only receive minimal status
      expect(data).toHaveProperty("status");
      expect(["ok", "unhealthy"]).toContain(data.status);

      // Must NOT leak database name, error messages, uptime, or platform version
      expect(data.databaseName).toBeUndefined();
      expect(data.databaseError).toBeUndefined();
      expect(data.uptimeSeconds).toBeUndefined();
      expect(data.version).toBeUndefined();
      expect(data.platform).toBeUndefined();
    });

    it("allows authorized operators with Bearer token to receive detailed diagnostics on /api/health", async () => {
      const testSecret = "test_auth_secret_with_32_characters_length";
      process.env.INTERNAL_HEALTH_TOKEN = testSecret;

      const { GET } = await import("../../apps/web/src/app/api/health/route");

      const operatorReq = new Request("http://localhost:3000/api/health", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${testSecret}`,
        },
      });

      const response = await GET(operatorReq);
      const data = await response.json();

      // Authorized operator receives full diagnostic fields
      expect(data).toHaveProperty("status");
      expect(data).toHaveProperty("timestamp");
      expect(data).toHaveProperty("database");
      expect(data).toHaveProperty("version");
    });

    it("does not authorize diagnostics with the root AUTH_SECRET", async () => {
      process.env.AUTH_SECRET = "root-session-signing-secret";
      delete process.env.INTERNAL_HEALTH_TOKEN;

      const { GET } = await import("../../apps/web/src/app/api/health/route");
      const request = new Request("http://localhost:3000/api/health", {
        headers: { Authorization: "Bearer root-session-signing-secret" },
      });

      const response = await GET(request);
      const data = await response.json();

      expect(data.timestamp).toBeUndefined();
      expect(data.database).toBeUndefined();
      expect(data.version).toBeUndefined();
    });

    it("redacts configuration errors and provider matrix for unauthenticated callers on /api/health/ready", async () => {
      process.env.NODE_ENV = "development";
      process.env.APP_ENV = "local_demo";

      const { GET } = await import("../../apps/web/src/app/api/health/ready/route");

      const publicReq = new Request("http://localhost:3000/api/health/ready", {
        method: "GET",
      });

      const response = await GET(publicReq);
      const data = await response.json();

      // Public caller receives minimal status only
      expect(data).toHaveProperty("status");
      expect(["ready", "not_ready"]).toContain(data.status);

      // Leaked diagnostics must be absent
      expect(data.infrastructure).toBeUndefined();
      expect(data.checks).toBeUndefined();
      expect(data.providers).toBeUndefined();
      expect(data.providerMatrix).toBeUndefined();
      expect(data.errors).toBeUndefined();
      expect(data.warnings).toBeUndefined();
    });

    it("does NOT label external providers as VERIFIED merely because an API key exists", async () => {
      const testSecret = "test_auth_secret_with_32_characters_length";
      process.env.INTERNAL_HEALTH_TOKEN = testSecret;
      process.env.NODE_ENV = "production";
      process.env.APP_ENV = "staging";
      process.env.MOYASAR_API_KEY = "test_moyasar_key";
      process.env.RESEND_API_KEY = "test_resend_key";

      const { GET } = await import("../../apps/web/src/app/api/health/ready/route");

      const operatorReq = new Request("http://localhost:3000/api/health/ready", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${testSecret}`,
        },
      });

      const response = await GET(operatorReq);
      const data = await response.json();

      // Provider matrix must classify configured keys as CONFIGURED, not STAGING_VERIFIED or PRODUCTION_VERIFIED
      expect(data.providerMatrix.moyasar).toBe("CONFIGURED");
      expect(data.providerMatrix.resendEmail).toBe("CONFIGURED");
      expect(data.providerMatrix.metaWhatsApp).toBe("NOT_CONFIGURED");
      expect(data.providerMatrix.unifonicSms).toBe("NOT_CONFIGURED");
    });
  });
});
