/**
 * Phase 10: OpenAI Provider Adapter
 * Fast and versatile generative model integration for SHARRIFNA.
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

export interface OpenAIConfig {
  apiKey?: string;
  modelName?: string;
  apiBaseUrl?: string;
}

export class OpenAIProviderAdapter implements AIGateway {
  readonly providerName = "OPENAI";
  private readonly apiKey: string;
  private readonly modelName: string;
  private readonly apiBaseUrl: string;
  private readonly circuitBreaker: CircuitBreaker;

  constructor(config?: OpenAIConfig) {
    this.apiKey = config?.apiKey || process.env.OPENAI_API_KEY || "";
    this.modelName =
      config?.modelName ||
      process.env.OPENAI_DEFAULT_MODEL ||
      process.env.OPENAI_MODEL ||
      "gpt-4o-mini";
    this.apiBaseUrl = config?.apiBaseUrl || "https://api.openai.com/v1";

    this.circuitBreaker = new CircuitBreaker({
      name: "OpenAIGateway",
      failureThreshold: 3,
      cooldownPeriodMs: 25000,
    });

    if (
      process.env.NODE_ENV === "production" &&
      (process.env.AI_PROVIDER || "").toUpperCase() === "OPENAI" &&
      !this.apiKey
    ) {
      throw new Error("AI_CONFIG_ERROR: OPENAI_API_KEY must be configured in production environment.");
    }
  }

  async generateInvitationCopy(input: GenerateInvitationCopyInput): Promise<GeneratedInvitationCopyOutput> {
    if (!this.apiKey) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("AI_CONFIG_ERROR: OpenAI API key missing in production.");
      }
      const isAr = input.language === "ar";
      return {
        headline: isAr ? "دعوة حضور كريمة" : "Distinguished Gathering",
        subheadline: input.eventName,
        body: isAr
          ? "يسعدنا ويشرفنا حضوركم ومشاركتنا أبهى الأوقات وأسعدها."
          : "We look forward to welcoming you to this special celebration.",
        tone: input.tone,
        language: input.language,
        tokensUsed: 130,
        creditCost: AI_CREDIT_COSTS.INVITATION_COPY,
        modelUsed: this.modelName,
      };
    }

    return this.circuitBreaker.execute(async () => {
      const isAr = input.language === "ar";
      const systemPrompt =
        "You are an elite event copywriter for SHARRIFNA. Return strictly valid JSON: {\"headline\": \"...\", \"subheadline\": \"...\", \"body\": \"...\"}.";

      const userPrompt = `Event: ${input.eventName}, Type: ${input.eventType}, Tone: ${input.tone}, Lang: ${input.language}`;

      const res = await fetch(`${this.apiBaseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.modelName,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error(`OPENAI_ERROR: HTTP ${res.status}`);
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || "{}";
      const parsed = JSON.parse(content);

      return {
        headline: parsed.headline || input.eventName,
        subheadline: parsed.subheadline || (isAr ? "يسعدنا حضوركم" : "Cordially invited"),
        body: parsed.body || "",
        tone: input.tone,
        language: input.language,
        tokensUsed: data.usage?.total_tokens || 120,
        creditCost: AI_CREDIT_COSTS.INVITATION_COPY,
        modelUsed: this.modelName,
      };
    });
  }

  async rewriteInvitationCopy(input: RewriteCopyInput): Promise<GeneratedInvitationCopyOutput> {
    if (!this.apiKey) {
      return {
        headline: "دعوة مميزة",
        subheadline: "",
        body: input.currentCopy,
        tone: input.targetTone,
        language: input.language,
        tokensUsed: 80,
        creditCost: AI_CREDIT_COSTS.REWRITE_COPY,
        modelUsed: this.modelName,
      };
    }

    return this.circuitBreaker.execute(async () => {
      const res = await fetch(`${this.apiBaseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.modelName,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: "Rewrite copy to target tone strictly as JSON: {\"headline\": \"...\", \"subheadline\": \"...\", \"body\": \"...\"}.",
            },
            {
              role: "user",
              content: `Current: ${input.currentCopy}, Target Tone: ${input.targetTone}, Language: ${input.language}`,
            },
          ],
        }),
      });

      if (!res.ok) throw new Error(`OPENAI_ERROR: HTTP ${res.status}`);
      const data = await res.json();
      const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");

      return {
        headline: parsed.headline || "دعوة كريمة",
        subheadline: parsed.subheadline || "",
        body: parsed.body || input.currentCopy,
        tone: input.targetTone,
        language: input.language,
        tokensUsed: data.usage?.total_tokens || 85,
        creditCost: AI_CREDIT_COSTS.REWRITE_COPY,
        modelUsed: this.modelName,
      };
    });
  }

  async generateThemeSuggestion(input: ThemeSuggestionInput): Promise<ThemeSuggestionOutput> {
    return {
      themeName: `Modern ${input.eventType}`,
      description: `Contemporary aesthetic styled for ${input.eventType}`,
      suggestedColors: {
        primary: "#BC9368",
        secondary: "#252322",
        accent: "#D5B490",
        background: "#1B1B1B",
        textColor: "#FFFFFF",
      },
      suggestedFont: "Cairo",
      visualStyle: "CONTEMPORARY_ELEGANT",
      suggestedTemplateCategory: "FORMAL",
      creditCost: AI_CREDIT_COSTS.THEME_SUGGESTION,
    };
  }
}
