export type AIInvitationTone =
  | "FORMAL_ROYAL"
  | "WARM_FAMILY"
  | "POETIC_ARABIC"
  | "CORPORATE_MODERN"
  | "CONCISE_MINIMAL";

export interface GenerateInvitationCopyInput {
  tone: AIInvitationTone;
  language: "ar" | "en";
  eventType: string;
  eventName: string;
  hostName?: string;
  notes?: string;
  maxHeadlineLength?: number;
  maxBodyLength?: number;
}

export interface GeneratedInvitationCopyOutput {
  headline: string;
  subheadline: string;
  body: string;
  tone: AIInvitationTone;
  language: "ar" | "en";
  tokensUsed: number;
  creditCost: number;
  modelUsed: string;
}

export interface RewriteCopyInput {
  currentCopy: string;
  targetTone: AIInvitationTone;
  language: "ar" | "en";
  instruction?: string;
}

export interface ThemeSuggestionInput {
  eventType: string;
  vibe?: string;
}

export interface ThemeSuggestionOutput {
  themeName: string;
  description: string;
  suggestedColors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    textColor: string;
  };
  suggestedFont: string;
  visualStyle: string;
  suggestedTemplateCategory: string;
  creditCost: number;
}

export const AI_CREDIT_COSTS = {
  INVITATION_COPY: 1,
  REWRITE_COPY: 1,
  THEME_SUGGESTION: 1,
  INVITATION_STATIC: 2,
  INVITATION_ANIMATED: 4,
  INVITATION_INTERACTIVE: 6,
  INVITATION_VIDEO_REEL: 12,
  AI_DESIGN_REGENERATE: 3,
  SMART_MATCHMAKING: 1,
} as const;

export interface AIGateway {
  readonly providerName: string;
  generateInvitationCopy(input: GenerateInvitationCopyInput): Promise<GeneratedInvitationCopyOutput>;
  rewriteInvitationCopy(input: RewriteCopyInput): Promise<GeneratedInvitationCopyOutput>;
  generateThemeSuggestion(input: ThemeSuggestionInput): Promise<ThemeSuggestionOutput>;
}

export class SafeDeterministicAIGateway implements AIGateway {
  readonly providerName = "DETERMINISTIC_SAFE_MOCK";

  async generateInvitationCopy(input: GenerateInvitationCopyInput): Promise<GeneratedInvitationCopyOutput> {
    const isAr = input.language === "ar";
    const hostSuffix = input.hostName
      ? (isAr ? (" بدعوة كريمة من " + input.hostName) : (" Cordially hosted by " + input.hostName))
      : "";

    let headline = "";
    let subheadline = "";
    let body = "";

    switch (input.tone) {
      case "FORMAL_ROYAL":
        headline = isAr ? "يشرفنا حضوركم ومشاركتنا أبهى اللحظات" : "We Are Deeply Honored by Your Gracious Presence";
        subheadline = isAr
          ? ("دعوة خاصة لحضور فعاليات " + input.eventName)
          : ("A Distinguished Invitation to " + input.eventName);
        body = isAr
          ? ("يتشرف الداعون بدعوة سعادتكم لمشاركتنا هذه المناسبة الكريمة والاستثنائية، ويسعدنا حضوركم لتكتمل بهجة هذا اللقاء المبارك." + hostSuffix)
          : ("We have the immense honor of inviting you to join us on this exceptional occasion. Your esteemed presence completes the distinction of our celebration." + hostSuffix);
        break;

      case "POETIC_ARABIC":
        headline = isAr ? "بفيض من المودة ومشاعر البهجة نلتقي" : "In Radiance and Joy, We Gather";
        subheadline = isAr ? ("أفراح ولقاء " + input.eventName) : ("Celebration of " + input.eventName);
        body = isAr
          ? ("على بساط المودة والمحبة، تتهادى أصدق الأمنيات للقياكم العطرة، حيث تكتمل الفرحة برؤيتكم وينير الجمع بوجودكم." + hostSuffix)
          : ("With warmth and high joy, we look forward to gathering with you in a memorable setting filled with grace and celebration." + hostSuffix);
        break;

      case "WARM_FAMILY":
        headline = isAr ? "أهلاً وسهلاً بكم بين أهلكم ومحبيكم" : "Welcome Among Family and Dear Friends";
        subheadline = isAr ? ("نحتفل معاً بمناسبة " + input.eventName) : ("Celebrating Together: " + input.eventName);
        body = isAr
          ? ("تسعدنا وتثلج صدورنا مشاركتكم لنا فرحتنا الغالية، ونتطلع بشوق لرؤيتكم وقضاء أمتع وأسعد الأوقات سوياً." + hostSuffix)
          : ("Our joy is complete only when shared with loved ones. We eagerly look forward to laughing, reminiscing, and celebrating this milestone together." + hostSuffix);
        break;

      case "CORPORATE_MODERN":
        headline = isAr ? "يسرنا دعوتكم لحضور هذا الحدث الريادي" : "Join Us for an Exclusive Executive Gathering";
        subheadline = isAr ? ("ملتقى " + input.eventName) : (input.eventName + " Summit");
        body = isAr
          ? ("يسعدنا انضمامكم لنخبة الرواد وقادة الفكر في هذا التجمع المهني المتميز، حيث نلتقي لتبادل الرؤى وصناعة المستقبل." + hostSuffix)
          : ("We cordially invite you to join distinguished industry leaders and pioneers for a transformative gathering of visionaries and innovators." + hostSuffix);
        break;

      case "CONCISE_MINIMAL":
      default:
        headline = isAr ? "دعوة حضور كريمة" : "You Are Cordially Invited";
        subheadline = isAr ? input.eventName : ("To " + input.eventName);
        body = isAr
          ? ("يسرنا لقاؤكم ومشاركتكم معنا هذه المناسبة الخاصة. حضوركم يشرفنا ويسعدنا." + hostSuffix)
          : ("We look forward to welcoming you to this special gathering. Your presence will be our greatest pleasure." + hostSuffix);
        break;
    }

    if (input.maxHeadlineLength && headline.length > input.maxHeadlineLength) {
      headline = headline.slice(0, input.maxHeadlineLength).trim();
    }
    if (input.maxBodyLength && body.length > input.maxBodyLength) {
      body = body.slice(0, input.maxBodyLength).trim();
    }

    return {
      headline,
      subheadline,
      body: body.trim(),
      tone: input.tone,
      language: input.language,
      tokensUsed: 65,
      creditCost: AI_CREDIT_COSTS.INVITATION_COPY,
      modelUsed: "sharrifna-creativity-v1",
    };
  }

  async rewriteInvitationCopy(input: RewriteCopyInput): Promise<GeneratedInvitationCopyOutput> {
    const isAr = input.language === "ar";
    let headline = isAr ? "صياغة مكرّمة بحلتها الجديدة" : "Refined and Elevated Invitation";
    let subheadline = isAr ? "نسخة منقحة تتناسب مع رقي المناسبة" : "Tailored with utmost elegance";
    let body = input.currentCopy;

    if (input.targetTone === "FORMAL_ROYAL") {
      body = isAr
        ? ("بكل التقدير والتبجيل، يسرنا أن نتوجه إليكم بأصدق عبارات الدعوة والترحيب: " + input.currentCopy)
        : ("With highest regards and distinction, we convey our deepest invitation: " + input.currentCopy);
    } else if (input.targetTone === "POETIC_ARABIC") {
      body = isAr
        ? ("على دروب الفرح نلتقي وفي ظلال السعادة نسعد بكم: " + input.currentCopy)
        : ("Under arches of joy and warmth, we celebrate together: " + input.currentCopy);
    } else if (input.targetTone === "CONCISE_MINIMAL") {
      body = isAr
        ? ("يسعدنا حضوركم: " + input.currentCopy.slice(0, 150))
        : ("We look forward to welcoming you: " + input.currentCopy.slice(0, 150));
    }

    return {
      headline,
      subheadline,
      body: body.trim(),
      tone: input.targetTone,
      language: input.language,
      tokensUsed: 48,
      creditCost: AI_CREDIT_COSTS.REWRITE_COPY,
      modelUsed: "sharrifna-creativity-v1",
    };
  }

  async generateThemeSuggestion(input: ThemeSuggestionInput): Promise<ThemeSuggestionOutput> {
    const typeUpper = (input.eventType || "WEDDING").toUpperCase();

    if (typeUpper.includes("WEDDING") || typeUpper.includes("GALA")) {
      return {
        themeName: "Royal Gold & Dark Charcoal",
        description: "Dark luxury aesthetic with warm champagne accents and frosted borders",
        suggestedColors: {
          primary: "#BC9368",
          secondary: "#252322",
          accent: "#D5B490",
          background: "#1B1B1B",
          textColor: "#FFFFFF",
        },
        suggestedFont: "IBM Plex Sans Arabic",
        visualStyle: "LUXURY_MINIMAL",
        suggestedTemplateCategory: "Luxury",
        creditCost: AI_CREDIT_COSTS.THEME_SUGGESTION,
      };
    }

    if (typeUpper.includes("CONFERENCE") || typeUpper.includes("TECH") || typeUpper.includes("EXHIBITION")) {
      return {
        themeName: "Futuristic Deep Obsidian",
        description: "High contrast tech palette with crisp bronze highlights and dark glass cards",
        suggestedColors: {
          primary: "#D5B490",
          secondary: "#1B1B1B",
          accent: "#BC9368",
          background: "#0C0A0A",
          textColor: "#FFFFFF",
        },
        suggestedFont: "IBM Plex Sans Arabic",
        visualStyle: "MODERN_HIGH_TECH",
        suggestedTemplateCategory: "Conference",
        creditCost: AI_CREDIT_COSTS.THEME_SUGGESTION,
      };
    }

    return {
      themeName: "Desert Sand & Warm Earth",
      description: "Warm heritage-inspired luxury with earthy undertones and gold trim",
      suggestedColors: {
        primary: "#BC9368",
        secondary: "#252322",
        accent: "#E4D3C4",
        background: "#1B1B1B",
        textColor: "#FFFFFF",
      },
      suggestedFont: "IBM Plex Sans Arabic",
      visualStyle: "HERITAGE_WARM",
      suggestedTemplateCategory: "Cultural",
      creditCost: AI_CREDIT_COSTS.THEME_SUGGESTION,
    };
  }
}


// ==========================================
// REAL CLOUD AI PROVIDER ADAPTER (GEMINI/REST)
// ==========================================

import { CircuitBreaker } from "./circuit-breaker";

export interface CloudAIConfig {
  apiKey?: string;
  endpoint?: string;
  modelName?: string;
}

export class CloudRESTAIProviderAdapter implements AIGateway {
  readonly providerName: string;
  private readonly apiKey: string;
  private readonly endpoint: string;
  private readonly modelName: string;
  private readonly circuitBreaker: CircuitBreaker;

  constructor(config?: CloudAIConfig) {
    this.providerName = "GEMINI_REST_ADAPTER";
    if (config && config.apiKey !== undefined) {
      this.apiKey = config.apiKey;
    } else {
      this.apiKey = process.env.AI_PROVIDER_API_KEY || process.env.GEMINI_API_KEY || "";
    }
    this.endpoint = config?.endpoint || process.env.AI_PROVIDER_ENDPOINT || "https://generativelanguage.googleapis.com/v1beta";
    this.modelName =
      config?.modelName ||
      process.env.GEMINI_DEFAULT_MODEL ||
      process.env.AI_MODEL_ALIAS ||
      "gemini-2.5-flash";

    this.circuitBreaker = new CircuitBreaker({
      name: "GoogleGeminiAIGateway",
      failureThreshold: 3,
      cooldownPeriodMs: 20000,
    });

    if (!this.apiKey) {
      throw new Error(
        "AI_CONFIG_ERROR: AI_PROVIDER is set to production but AI_PROVIDER_API_KEY is missing from environment. " +
        "Ensure GEMINI_API_KEY or AI_PROVIDER_API_KEY is configured on the server."
      );
    }
  }

  private parseJsonPayload(rawText: string): Record<string, unknown> {
    const cleaned = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    try {
      const parsed = JSON.parse(cleaned);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Parsed value is not a JSON object");
      }
      return parsed as Record<string, unknown>;
    } catch {
      throw new Error("AI_PROVIDER_INVALID_JSON: Provider returned malformed JSON payload");
    }
  }

  async generateInvitationCopy(input: GenerateInvitationCopyInput): Promise<GeneratedInvitationCopyOutput> {
    const isAr = input.language === "ar";
    const systemPrompt = "You are an elite luxury event copywriter for INVAILIX. Generate an invitation headline, subheadline, and body text strictly as JSON. " +
      "CRITICAL: Do NOT invent event dates, times, venues, or guest names. Focus solely on creative invitation greeting and tone. Return JSON: { \"headline\": \"...\", \"subheadline\": \"...\", \"body\": \"...\" }";

    const userPrompt = `Event Name: ${input.eventName}\nEvent Type: ${input.eventType}\nTone: ${input.tone}\nLanguage: ${input.language}\nHost: ${input.hostName || "N/A"}\nNotes: ${input.notes || "None"}`;

    return this.circuitBreaker.execute(async () => {
      let retries = 0;
      const maxRetries = 2;
      let lastErr: Error | null = null;

      while (retries <= maxRetries) {
        try {
          const response = await fetch(`${this.endpoint}/models/${this.modelName}:generateContent`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": this.apiKey,
            },
            signal: AbortSignal.timeout(15000),
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
              generationConfig: { responseMimeType: "application/json" }
            })
          });

          if (!response.ok) {
            if ((response.status === 429 || response.status >= 500) && retries < maxRetries) {
              retries++;
              await new Promise((res) => setTimeout(res, 300 * Math.pow(2, retries)));
              continue;
            }
            throw new Error(`AI_PROVIDER_HTTP_ERROR: Provider returned ${response.status}`);
          }

          const json = await response.json();
          const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) throw new Error("AI_PROVIDER_EMPTY_RESPONSE: No text returned by model");

          const parsed = this.parseJsonPayload(String(rawText));
          return {
            headline: typeof parsed.headline === "string" && parsed.headline ? parsed.headline : input.eventName,
            subheadline: typeof parsed.subheadline === "string" && parsed.subheadline ? parsed.subheadline : (isAr ? "يسعدنا ويشرفنا حضوركم" : "Cordially invites you"),
            body: typeof parsed.body === "string" && parsed.body ? parsed.body : (isAr ? "يسرنا دعوتكم لمشاركتنا هذه المناسبة الخاصة." : "We look forward to welcoming you to this special gathering."),
            tone: input.tone,
            language: input.language,
            tokensUsed: 120,
            creditCost: AI_CREDIT_COSTS.INVITATION_COPY,
            modelUsed: this.modelName
          };
        } catch (err: unknown) {
          const errorObj = err instanceof Error ? err : new Error(String(err));
          lastErr = errorObj;
          if (retries < maxRetries && (errorObj.name === "TimeoutError" || errorObj.message.includes("fetch failed"))) {
            retries++;
            await new Promise((res) => setTimeout(res, 300 * Math.pow(2, retries)));
            continue;
          }
          break;
        }
      }

      throw lastErr || new Error("AI_GATEWAY_EXECUTION_FAILURE");
    });
  }

  async rewriteInvitationCopy(input: RewriteCopyInput): Promise<GeneratedInvitationCopyOutput> {
    const systemPrompt = "You are an elite luxury event copywriter for INVAILIX. Rewrite the provided copy in the specified tone strictly as JSON: { \"headline\": \"...\", \"subheadline\": \"...\", \"body\": \"...\" }. Do NOT invent missing dates or venues.";
    const userPrompt = `Current Copy: ${input.currentCopy}\nTarget Tone: ${input.targetTone}\nLanguage: ${input.language}`;

    const maxRetries = 1;
    let lastErr: Error | null = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.endpoint}/models/${this.modelName}:generateContent`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": this.apiKey,
          },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });

        if (!response.ok) {
          if ((response.status === 429 || response.status >= 500) && attempt < maxRetries) {
            await new Promise((res) => setTimeout(res, 300));
            continue;
          }
          throw new Error(`AI_PROVIDER_HTTP_ERROR: Provider returned ${response.status}`);
        }
        const json = await response.json();
        const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) throw new Error("AI_PROVIDER_EMPTY_RESPONSE: No text returned by model");

        const parsed = this.parseJsonPayload(String(rawText));
        return {
          headline: typeof parsed.headline === "string" && parsed.headline ? parsed.headline : "دعوة كريمة",
          subheadline: typeof parsed.subheadline === "string" ? parsed.subheadline : "",
          body: typeof parsed.body === "string" && parsed.body ? parsed.body : input.currentCopy,
          tone: input.targetTone,
          language: input.language,
          tokensUsed: 95,
          creditCost: AI_CREDIT_COSTS.REWRITE_COPY,
          modelUsed: this.modelName
        };
      } catch (err: unknown) {
        const errorObj = err instanceof Error ? err : new Error(String(err));
        lastErr = errorObj;
        if (attempt < maxRetries && (errorObj.name === "TimeoutError" || errorObj.message.includes("fetch failed"))) {
          await new Promise((res) => setTimeout(res, 300));
          continue;
        }
        break;
      }
    }

    throw new Error(`AI_GATEWAY_EXECUTION_FAILURE: ${lastErr?.message || "Unknown provider failure"}`);
  }

  async generateThemeSuggestion(input: ThemeSuggestionInput): Promise<ThemeSuggestionOutput> {
    const fallback = new SafeDeterministicAIGateway();
    return fallback.generateThemeSuggestion(input);
  }
}

// ==========================================
// AI GATEWAY FACTORY (ENVIRONMENT RESOLUTION)
// ==========================================

export function createAIGateway(): AIGateway {
  const provider = (process.env.AI_PROVIDER || "MOCK").toUpperCase();

  if (provider !== "MOCK" && (provider === "GEMINI" || provider === "PRODUCTION" || provider === "CLOUD" || process.env.GEMINI_API_KEY)) {
    return new CloudRESTAIProviderAdapter();
  }

  // SafeDeterministicAIGateway is strictly for development, test, and CI
  if (
    process.env.APP_ENV === "production" ||
    ((process.env.NODE_ENV === "production" || process.env.APP_ENV === "staging") &&
      process.env.NODE_ENV !== "test")
  ) {
    // In staging / production without credentials, throw NOT_CONFIGURED
    return new Proxy({} as AIGateway, {
      get(_, prop) {
        return () => {
          throw new Error("AI_PROVIDER_NOT_CONFIGURED: External AI providers (Google Gemini / OpenAI / Anthropic) are NOT_CONFIGURED. Real AI credentials pending owner onboarding.");
        };
      },
    });
  }

  return new SafeDeterministicAIGateway();
}

export const defaultAIGateway: AIGateway = createAIGateway();

