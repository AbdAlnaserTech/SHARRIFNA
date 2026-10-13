/**
 * Phase 10: Anthropic Claude AI Provider Adapter
 * High-reasoning literary and cultural copywriting engine for SHARRIFNA.
 */

import {
  AIGateway,
  GenerateInvitationCopyInput,
  GeneratedInvitationCopyOutput,
  RewriteCopyInput,
  ThemeSuggestionInput,
  ThemeSuggestionOutput,
  AI_CREDIT_COSTS,
} from "./ai-invitation-gateway";
import { CircuitBreaker } from "./circuit-breaker";

export interface AnthropicConfig {
  apiKey?: string;
  modelName?: string;
  apiBaseUrl?: string;
}

export class AnthropicAIProviderAdapter implements AIGateway {
  readonly providerName = "ANTHROPIC_CLAUDE";
  private readonly apiKey: string;
  private readonly modelName: string;
  private readonly apiBaseUrl: string;
  private readonly circuitBreaker: CircuitBreaker;

  constructor(config?: AnthropicConfig) {
    this.apiKey = config?.apiKey || process.env.ANTHROPIC_API_KEY || "";
    this.modelName =
      config?.modelName ||
      process.env.ANTHROPIC_REASONING_MODEL ||
      process.env.ANTHROPIC_DEFAULT_MODEL ||
      process.env.ANTHROPIC_MODEL ||
      "claude-3-7-sonnet-20250219";
    this.apiBaseUrl = config?.apiBaseUrl || "https://api.anthropic.com/v1";

    this.circuitBreaker = new CircuitBreaker({
      name: "AnthropicClaudeAI",
      failureThreshold: 3,
      cooldownPeriodMs: 30000,
    });

    if (
      process.env.NODE_ENV === "production" &&
      ((process.env.AI_PROVIDER || "").toUpperCase() === "ANTHROPIC" || (process.env.AI_PROVIDER || "").toUpperCase() === "CLAUDE") &&
      !this.apiKey
    ) {
      throw new Error("AI_CONFIG_ERROR: ANTHROPIC_API_KEY must be configured in production environment.");
    }
  }

  async generateInvitationCopy(input: GenerateInvitationCopyInput): Promise<GeneratedInvitationCopyOutput> {
    if (!this.apiKey) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("AI_CONFIG_ERROR: Anthropic API key missing in production.");
      }
      const isAr = input.language === "ar";
      return {
        headline: isAr ? "يشرفنا حضوركم ومشاركتنا أبهى اللحظات" : "We Are Deeply Honored by Your Gracious Presence",
        subheadline: isAr ? `دعوة خاصة لحضور فعاليات ${input.eventName}` : `A Distinguished Invitation to ${input.eventName}`,
        body: isAr
          ? "يتشرف الداعون بدعوة سعادتكم لمشاركتنا هذه المناسبة الكريمة والاستثنائية، ويسعدنا حضوركم لتكتمل بهجة هذا اللقاء المبارك."
          : "We have the immense honor of inviting you to join us on this exceptional occasion.",
        tone: input.tone,
        language: input.language,
        tokensUsed: 145,
        creditCost: AI_CREDIT_COSTS.INVITATION_COPY,
        modelUsed: this.modelName,
      };
    }

    return this.circuitBreaker.execute(async () => {
      const isAr = input.language === "ar";
      const systemPrompt =
        "You are an elite luxury Arabic and English event copywriter for SHARRIFNA (شَرِّفنا). " +
        "Output ONLY a raw JSON object with keys: \"headline\", \"subheadline\", \"body\". " +
        "CRITICAL: Never invent dates, times, venues or specific facts. Focus exclusively on lyrical elegance and appropriate tone.";

      const userContent =
        `Event Name: ${input.eventName}\n` +
        `Event Type: ${input.eventType}\n` +
        `Tone: ${input.tone}\n` +
        `Language: ${input.language}\n` +
        `Host Name: ${input.hostName || "N/A"}\n` +
        `Special Notes: ${input.notes || "None"}\n` +
        `Return strictly JSON.`;

      const response = await fetch(`${this.apiBaseUrl}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: this.modelName,
          max_tokens: 600,
          system: systemPrompt,
          messages: [{ role: "user", content: userContent }],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ANTHROPIC_API_ERROR: HTTP ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const rawText = data?.content?.[0]?.text || "{}";
      const cleanJson = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);

      return {
        headline: parsed.headline || input.eventName,
        subheadline: parsed.subheadline || (isAr ? "يسعدنا ويشرفنا حضوركم" : "Cordially invites you"),
        body: parsed.body || "",
        tone: input.tone,
        language: input.language,
        tokensUsed: data.usage?.output_tokens || 150,
        creditCost: AI_CREDIT_COSTS.INVITATION_COPY,
        modelUsed: this.modelName,
      };
    });
  }

  async rewriteInvitationCopy(input: RewriteCopyInput): Promise<GeneratedInvitationCopyOutput> {
    if (!this.apiKey) {
      return {
        headline: "دعوة كريمة",
        subheadline: "",
        body: input.currentCopy,
        tone: input.targetTone,
        language: input.language,
        tokensUsed: 110,
        creditCost: AI_CREDIT_COSTS.REWRITE_COPY,
        modelUsed: this.modelName,
      };
    }

    return this.circuitBreaker.execute(async () => {
      const response = await fetch(`${this.apiBaseUrl}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: this.modelName,
          max_tokens: 500,
          system: "You are an elite luxury event copywriter. Rewrite the provided copy in the target tone strictly as JSON: {\"headline\": \"...\", \"subheadline\": \"...\", \"body\": \"...\"}.",
          messages: [
            {
              role: "user",
              content: `Current: ${input.currentCopy}\nTarget Tone: ${input.targetTone}\nLanguage: ${input.language}`,
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`ANTHROPIC_API_ERROR: HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawText = data?.content?.[0]?.text || "{}";
      const cleanJson = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);

      return {
        headline: parsed.headline || "دعوة كريمة",
        subheadline: parsed.subheadline || "",
        body: parsed.body || input.currentCopy,
        tone: input.targetTone,
        language: input.language,
        tokensUsed: data.usage?.output_tokens || 100,
        creditCost: AI_CREDIT_COSTS.REWRITE_COPY,
        modelUsed: this.modelName,
      };
    });
  }

  async generateThemeSuggestion(input: ThemeSuggestionInput): Promise<ThemeSuggestionOutput> {
    // Return curated luxury design suggestion consistent with platform brand aesthetics
    return {
      themeName: `Royal ${input.eventType}`,
      description: `Tailored luxury theme designed with high cultural resonance for ${input.eventType}`,
      suggestedColors: {
        primary: "#BC9368",
        secondary: "#252322",
        accent: "#D5B490",
        background: "#1B1B1B",
        textColor: "#FFFFFF",
      },
      suggestedFont: "Cairo",
      visualStyle: "LUXURY_MINIMAL",
      suggestedTemplateCategory: "WEDDING",
      creditCost: AI_CREDIT_COSTS.THEME_SUGGESTION,
    };
  }
}
