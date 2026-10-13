// Core AI Operation Enums & Types
export type AIOperationType = "POETIC_COPY" | "FORMAL_INVITATION" | "EVENT_DESCRIPTION" | "VISUAL_BACKGROUND";

export interface AIOperationInput {
  operation: AIOperationType;
  prompt: string;
  language: "ar" | "en";
  metadata?: Record<string, unknown>;
}

export interface AIOperationOutput {
  operation: AIOperationType;
  result: string;
  tokensUsed?: number;
  creditCost: number;
  modelUsed: string;
}

// AI Gateway Provider Adapter Interface
export interface AIProviderAdapter {
  readonly providerName: string;
  generateText(input: AIOperationInput, modelName?: string): Promise<AIOperationOutput>;
  generateImage?(input: AIOperationInput, modelName?: string): Promise<AIOperationOutput>;
}

// Model Registry Configuration
export interface ModelConfig {
  id: string;
  provider: string;
  contextWindow: number;
  costPerOperation: Record<AIOperationType, number>;
}

export const DEFAULT_MODEL_REGISTRY: Record<string, ModelConfig> = {
  "gemini-2.5-flash": {
    id: "gemini-2.5-flash",
    provider: "GEMINI",
    contextWindow: 1000000,
    costPerOperation: {
      POETIC_COPY: 1,
      FORMAL_INVITATION: 1,
      EVENT_DESCRIPTION: 1,
      VISUAL_BACKGROUND: 5,
    },
  },
  "mock-generator-v1": {
    id: "mock-generator-v1",
    provider: "MOCK",
    contextWindow: 10000,
    costPerOperation: {
      POETIC_COPY: 1,
      FORMAL_INVITATION: 1,
      EVENT_DESCRIPTION: 1,
      VISUAL_BACKGROUND: 5,
    },
  },
};

// Safe Mock AI Adapter for Local Development & Testing
export class MockAIProviderAdapter implements AIProviderAdapter {
  readonly providerName = "MOCK";

  async generateText(input: AIOperationInput, modelName = "mock-generator-v1"): Promise<AIOperationOutput> {
    const model = DEFAULT_MODEL_REGISTRY[modelName] ?? DEFAULT_MODEL_REGISTRY["mock-generator-v1"]!;
    return {
      operation: input.operation,
      result:
        input.language === "ar"
          ? "نتشرف بدعوتكم لحضور حفلنا البهيج، ونسعد بمشاركتكم فرحتنا بحضوركم الكريم."
          : "We are deeply honored to invite you to celebrate this joyous occasion with us.",
      tokensUsed: 42,
      creditCost: model.costPerOperation[input.operation] ?? 1,
      modelUsed: model.id,
    };
  }
}
