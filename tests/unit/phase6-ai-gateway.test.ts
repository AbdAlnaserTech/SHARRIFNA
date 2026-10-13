import { describe, it, expect } from "vitest";
import { defaultAIGateway, AI_CREDIT_COSTS } from "@sharrifna/shared";

describe("Phase 6 AI Gateway & Creative Engine Unit Tests", () => {
  it("generates formal royal Arabic copy with factual safety intact", async () => {
    const result = await defaultAIGateway.generateInvitationCopy({
      tone: "FORMAL_ROYAL",
      language: "ar",
      eventType: "WEDDING",
      eventName: "حفل زفاف آل فيصل وآل سعود",
      hostName: "الأمير فيصل بن عبدالعزيز",
    });

    expect(result.headline).toContain("يشرفنا حضوركم");
    expect(result.subheadline).toContain("حفل زفاف آل فيصل وآل سعود");
    expect(result.body).toContain("الأمير فيصل بن عبدالعزيز");
    expect(result.creditCost).toBe(AI_CREDIT_COSTS.INVITATION_COPY);
    expect(result.modelUsed).toBe("sharrifna-creativity-v1");
  });

  it("generates poetic Arabic copy with literary nuance", async () => {
    const result = await defaultAIGateway.generateInvitationCopy({
      tone: "POETIC_ARABIC",
      language: "ar",
      eventType: "GALA",
      eventName: "أمسية العطاء السنوية",
    });

    expect(result.headline).toContain("بفيض من المودة ومشاعر البهجة");
    expect(result.body).toContain("على بساط المودة والمحبة");
    expect(result.creditCost).toBe(1);
  });

  it("generates English corporate copy accurately", async () => {
    const result = await defaultAIGateway.generateInvitationCopy({
      tone: "CORPORATE_MODERN",
      language: "en",
      eventType: "CONFERENCE",
      eventName: "Global Tech Summit 2026",
      hostName: "Apex Corporation",
    });

    expect(result.headline).toContain("Exclusive Executive Gathering");
    expect(result.subheadline).toContain("Global Tech Summit 2026 Summit");
    expect(result.body).toContain("Cordially hosted by Apex Corporation");
  });

  it("respects max headline and body length constraints", async () => {
    const result = await defaultAIGateway.generateInvitationCopy({
      tone: "CONCISE_MINIMAL",
      language: "en",
      eventType: "PRIVATE_PARTY",
      eventName: "VIP Dinner",
      maxHeadlineLength: 15,
      maxBodyLength: 40,
    });

    expect(result.headline.length).toBeLessThanOrEqual(15);
    expect(result.body.length).toBeLessThanOrEqual(40);
  });

  it("rewrites existing copy preserving essence under royal tone", async () => {
    const result = await defaultAIGateway.rewriteInvitationCopy({
      currentCopy: "يسعدنا حضوركم لحفلتنا غداً في القاعة الكبرى.",
      targetTone: "FORMAL_ROYAL",
      language: "ar",
    });

    expect(result.body).toContain("بكل التقدير والتبجيل");
    expect(result.body).toContain("يسعدنا حضوركم لحفلتنا");
    expect(result.creditCost).toBe(AI_CREDIT_COSTS.REWRITE_COPY);
  });

  it("suggests cohesive theme palettes by event type", async () => {
    const weddingTheme = await defaultAIGateway.generateThemeSuggestion({
      eventType: "WEDDING",
      vibe: "luxury",
    });
    expect(weddingTheme.suggestedColors.primary).toBe("#BC9368");
    expect(weddingTheme.visualStyle).toBe("LUXURY_MINIMAL");
    expect(weddingTheme.suggestedTemplateCategory).toBe("Luxury");

    const confTheme = await defaultAIGateway.generateThemeSuggestion({
      eventType: "CONFERENCE",
      vibe: "high-tech",
    });
    expect(confTheme.suggestedColors.primary).toBe("#D5B490");
    expect(confTheme.suggestedColors.background).toBe("#0C0A0A");
    expect(confTheme.visualStyle).toBe("MODERN_HIGH_TECH");
    expect(confTheme.suggestedTemplateCategory).toBe("Conference");
  });
});