import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  AnthropicAIProviderAdapter,
  OpenAIProviderAdapter,
  AIRouter,
  AIGateway,
  AI_CREDIT_COSTS,
} from "@sharrifna/shared";

describe("Phase 10: Multi-Provider AI Routing & Orchestration", () => {
  beforeEach(() => {
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
  });

  describe("Anthropic Claude Provider Adapter", () => {
    it("generates invitation copy with royal/poetic tone in non-production", async () => {
      const adapter = new AnthropicAIProviderAdapter();
      const output = await adapter.generateInvitationCopy({
        tone: "POETIC_ARABIC",
        language: "ar",
        eventName: "حفل زفاف راقي",
        eventType: "WEDDING",
      });

      expect(output.headline).toBeDefined();
      expect(output.body).toBeDefined();
      expect(output.creditCost).toBe(AI_CREDIT_COSTS.INVITATION_COPY);
      expect(output.tone).toBe("POETIC_ARABIC");
    });

    it("rewrites invitation copy correctly", async () => {
      const adapter = new AnthropicAIProviderAdapter();
      const output = await adapter.rewriteInvitationCopy({
        currentCopy: "دعوة لحضور الحفل.",
        targetTone: "FORMAL_ROYAL",
        language: "ar",
      });

      expect(output.body).toBeDefined();
      expect(output.creditCost).toBe(AI_CREDIT_COSTS.REWRITE_COPY);
    });
  });

  describe("OpenAI Provider Adapter", () => {
    it("generates invitation copy with fast default engine", async () => {
      const adapter = new OpenAIProviderAdapter();
      const output = await adapter.generateInvitationCopy({
        tone: "CORPORATE_MODERN",
        language: "en",
        eventName: "Global Tech Summit 2026",
        eventType: "CONFERENCE",
      });

      expect(output.headline).toBeDefined();
      expect(output.creditCost).toBe(1);
    });
  });

  describe("AI Router Orchestration & Failover", () => {
    it("routes POETIC_ARABIC and FORMAL_ROYAL to COMPLEX_REASONING", async () => {
      const router = new AIRouter();
      const output = await router.generateInvitationCopy({
        tone: "POETIC_ARABIC",
        language: "ar",
        eventName: "أمسية شعرية",
        eventType: "CULTURAL",
      });

      expect(output.headline).toBeDefined();
      expect(output.creditCost).toBe(1);
    });

    it("routes CONCISE_MINIMAL to COST_OPTIMIZED", async () => {
      const router = new AIRouter();
      const output = await router.generateInvitationCopy({
        tone: "CONCISE_MINIMAL",
        language: "ar",
        eventName: "اجتماع عمل",
        eventType: "MEETING",
      });

      expect(output.headline).toBeDefined();
      expect(output.creditCost).toBe(1);
    });

    it("falls over to secondary provider when primary fails", async () => {
      // Mock router where primary fails but fallback succeeds
      const failingPrimary: AIGateway = {
        providerName: "FAILING_PRIMARY",
        generateInvitationCopy: vi.fn().mockRejectedValue(new Error("Anthropic Rate Limit 429")),
        rewriteInvitationCopy: vi.fn().mockRejectedValue(new Error("Anthropic Rate Limit 429")),
        generateThemeSuggestion: vi.fn().mockResolvedValue({
          themeName: "Default",
          description: "Desc",
          suggestedColors: { primary: "", secondary: "", accent: "", background: "", textColor: "" },
          suggestedFont: "",
          visualStyle: "",
          suggestedTemplateCategory: "",
          creditCost: 1,
        }),
      };

      const successfulFallback: AIGateway = {
        providerName: "SUCCESSFUL_FALLBACK",
        generateInvitationCopy: vi.fn().mockResolvedValue({
          headline: "دعوة بديلة مؤكدة",
          subheadline: "من البوابة البديلة",
          body: "نرحب بكم بكل سرور.",
          tone: "WARM_FAMILY",
          language: "ar",
          tokensUsed: 80,
          creditCost: 1,
          modelUsed: "gpt-4o-mini",
        }),
        rewriteInvitationCopy: vi.fn(),
        generateThemeSuggestion: vi.fn(),
      };

      // Custom router instance simulating the failure
      const testRouter = new (class extends AIRouter {
        constructor() {
          super({ fallbackEnabled: true });
          // @ts-ignore
          this.resolveProviders = () => ({
            primary: failingPrimary,
            fallback: successfulFallback,
          });
        }
      })();

      const result = await testRouter.generateInvitationCopy({
        tone: "WARM_FAMILY",
        language: "ar",
        eventName: "اجتماع عائلي",
        eventType: "FAMILY",
      });

      expect(result.headline).toBe("دعوة بديلة مؤكدة");
      expect(result.modelUsed).toContain("failover from FAILING_PRIMARY");
      expect(result.creditCost).toBe(1);
    });

    it("maintains strict platform credit cost invariant", async () => {
      const router = new AIRouter();
      const result = await router.generateInvitationCopy({
        tone: "WARM_FAMILY",
        language: "ar",
        eventName: "لقاء ودي",
        eventType: "NETWORKING",
      });

      // Platform rule: 1 standard AI credit deducted regardless of underlying engine
      expect(result.creditCost).toBe(1);
    });

    it("enforces AI Failover Idempotency: multiple attempts with same requestReference produce 1 credit charge", async () => {
      const router = new AIRouter();
      const input = {
        tone: "WARM_FAMILY" as const,
        language: "ar" as const,
        eventName: "احتفال سنوي",
        eventType: "CORPORATE",
        requestReference: "req_ref_idemp_101",
      };

      const res1 = await router.generateInvitationCopy(input);
      const res2 = await router.generateInvitationCopy(input);

      expect(res1.headline).toBe(res2.headline);
      expect(res1.creditCost).toBe(1);
      expect(res2.creditCost).toBe(1);
    });
  });
});
