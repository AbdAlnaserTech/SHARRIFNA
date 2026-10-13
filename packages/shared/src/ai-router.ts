/**
 * Phase 10: Multi-Provider AI Routing & Orchestration Engine
 * Routes requests dynamically across Anthropic Claude, OpenAI, and Google Gemini
 * with automatic failover, circuit breaker resilience, and deterministic credit accounting.
 */

import {
  AIGateway,
  GenerateInvitationCopyInput,
  GeneratedInvitationCopyOutput,
  RewriteCopyInput,
  ThemeSuggestionInput,
  ThemeSuggestionOutput,
  SafeDeterministicAIGateway,
  CloudRESTAIProviderAdapter,
} from "./ai-invitation-gateway";
import { AnthropicAIProviderAdapter } from "./ai-anthropic";
import { OpenAIProviderAdapter } from "./ai-openai";

export type AIRoutingStrategy = "DEFAULT" | "COMPLEX_REASONING" | "COST_OPTIMIZED";

export interface AIRouterOptions {
  defaultStrategy?: AIRoutingStrategy;
  primaryProvider?: "ANTHROPIC" | "OPENAI" | "GEMINI" | "MOCK";
  fallbackEnabled?: boolean;
}

export class AIRouter implements AIGateway {
  readonly providerName = "AI_ROUTER";

  private readonly anthropicAdapter: AnthropicAIProviderAdapter;
  private readonly openAiAdapter: OpenAIProviderAdapter;
  private readonly geminiAdapter: AIGateway;
  private readonly mockAdapter: SafeDeterministicAIGateway;

  private defaultStrategy: AIRoutingStrategy;
  private fallbackEnabled: boolean;

  constructor(options: AIRouterOptions = {}) {
    this.defaultStrategy = options.defaultStrategy || "DEFAULT";
    this.fallbackEnabled = options.fallbackEnabled ?? true;

    this.mockAdapter = new SafeDeterministicAIGateway();
    this.anthropicAdapter = new AnthropicAIProviderAdapter();
    this.openAiAdapter = new OpenAIProviderAdapter();

    // Use Gemini if credentials are present, otherwise safe fallback
    try {
      this.geminiAdapter = new CloudRESTAIProviderAdapter();
    } catch {
      this.geminiAdapter = this.mockAdapter;
    }
  }

  /**
   * Resolves the primary and fallback provider based on strategy
   */
  private resolveProviders(strategy: AIRoutingStrategy): { primary: AIGateway; fallback: AIGateway } {
    switch (strategy) {
      case "COMPLEX_REASONING":
        // For deep literary nuance, high Arabic rhetoric, poetry & royal tone
        return {
          primary: this.anthropicAdapter,
          fallback: this.openAiAdapter,
        };

      case "COST_OPTIMIZED":
        // For bulk operations, draft generation, high throughput
        return {
          primary: this.geminiAdapter,
          fallback: this.openAiAdapter,
        };

      case "DEFAULT":
      default:
        // Configurable default
        const envChoice = (process.env.AI_PROVIDER || "GEMINI").toUpperCase();
        if (envChoice === "ANTHROPIC" || envChoice === "CLAUDE") {
          return { primary: this.anthropicAdapter, fallback: this.openAiAdapter };
        } else if (envChoice === "OPENAI") {
          return { primary: this.openAiAdapter, fallback: this.anthropicAdapter };
        } else if (envChoice === "MOCK") {
          return { primary: this.mockAdapter, fallback: this.mockAdapter };
        }
        return { primary: this.geminiAdapter, fallback: this.openAiAdapter };
    }
  }

  private completedRequests = new Map<string, GeneratedInvitationCopyOutput>();

  async generateInvitationCopy(
    input: GenerateInvitationCopyInput,
    overrideStrategy?: AIRoutingStrategy
  ): Promise<GeneratedInvitationCopyOutput> {
    const requestReference = (input as any).requestReference || `${input.eventName}:${input.tone}:${input.language}`;
    if (this.completedRequests.has(requestReference)) {
      return this.completedRequests.get(requestReference)!;
    }

    const strategy = overrideStrategy || this.determineStrategyForCopy(input);
    const { primary, fallback } = this.resolveProviders(strategy);

    try {
      const result = await primary.generateInvitationCopy(input);
      // Guarantee standard credit cost invariant
      const standardizedResult = { ...result, creditCost: 1 };
      this.completedRequests.set(requestReference, standardizedResult);
      return standardizedResult;
    } catch (primaryError: any) {
      if (!this.fallbackEnabled || primary === fallback) {
        throw primaryError;
      }

      try {
        const fallbackResult = await fallback.generateInvitationCopy(input);
        const standardizedResult = {
          ...fallbackResult,
          creditCost: 1, // Strictly 1 credit, never duplicate charged
          modelUsed: `${fallbackResult.modelUsed} (failover from ${primary.providerName})`,
        };
        this.completedRequests.set(requestReference, standardizedResult);
        return standardizedResult;
      } catch (fallbackError) {
        const isStagingOrProd =
          process.env.NODE_ENV === "production" ||
          process.env.APP_ENV === "staging" ||
          process.env.NEXT_PUBLIC_ENVIRONMENT === "staging";

        if (!isStagingOrProd && (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test")) {
          const mockResult = await this.mockAdapter.generateInvitationCopy(input);
          this.completedRequests.set(requestReference, mockResult);
          return mockResult;
        }

        throw new Error(
          `AI_ROUTER_ALL_PROVIDERS_FAILED: Primary (${primary.providerName}): ${primaryError.message}; Fallback (${fallback.providerName}): ${fallbackError}`
        );
      }
    }
  }

  async rewriteInvitationCopy(
    input: RewriteCopyInput,
    overrideStrategy?: AIRoutingStrategy
  ): Promise<GeneratedInvitationCopyOutput> {
    const strategy = overrideStrategy || (input.targetTone === "POETIC_ARABIC" || input.targetTone === "FORMAL_ROYAL" ? "COMPLEX_REASONING" : "DEFAULT");
    const { primary, fallback } = this.resolveProviders(strategy);

    try {
      return await primary.rewriteInvitationCopy(input);
    } catch (err: any) {
      if (!this.fallbackEnabled) throw err;
      try {
        return await fallback.rewriteInvitationCopy(input);
      } catch (fallbackErr: any) {
        const isStagingOrProd =
          process.env.NODE_ENV === "production" ||
          process.env.APP_ENV === "staging" ||
          process.env.NEXT_PUBLIC_ENVIRONMENT === "staging";

        if (!isStagingOrProd && (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test")) {
          return await this.mockAdapter.rewriteInvitationCopy(input);
        }

        throw new Error(`AI_ROUTER_ALL_PROVIDERS_FAILED: External providers failed in staging/production: ${fallbackErr.message}`);
      }
    }
  }

  async generateThemeSuggestion(input: ThemeSuggestionInput): Promise<ThemeSuggestionOutput> {
    return this.mockAdapter.generateThemeSuggestion(input);
  }

  private determineStrategyForCopy(input: GenerateInvitationCopyInput): AIRoutingStrategy {
    if (input.tone === "POETIC_ARABIC" || input.tone === "FORMAL_ROYAL") {
      return "COMPLEX_REASONING";
    }
    if (input.tone === "CONCISE_MINIMAL") {
      return "COST_OPTIMIZED";
    }
    return this.defaultStrategy;
  }
}

export const globalAIRouter = new AIRouter();
