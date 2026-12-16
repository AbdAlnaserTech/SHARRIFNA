import { z } from "zod";

export const productionEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "staging", "production"]).default("development"),
  APP_ENV: z.enum(["development", "test", "staging", "production"]).optional(),
  NEXT_PUBLIC_ENVIRONMENT: z.string().optional(),
  DATABASE_URL: z.string().url(),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters in production"),
  AUTH_SESSION_EXPIRY_SECONDS: z.coerce.number().default(604800),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  
  // Providers
  PAYMENT_PROVIDER: z.enum(["MOCK", "STRIPE", "MOYASAR", "HYPERPAY"]).default("MOCK"),
  PAYMENT_WEBHOOK_SECRET: z.string().optional(),
  
  MESSAGING_PROVIDER: z.enum(["MOCK", "UNIFONIC", "WHATSAPP", "RESEND"]).default("MOCK"),
  MESSAGING_WEBHOOK_SECRET: z.string().optional(),
  
  AI_PROVIDER: z.enum(["MOCK", "GEMINI"]).default("MOCK"),
  GEMINI_API_KEY: z.string().optional(),

  // Redis / Distributed Rate Limiter
  REDIS_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  RATE_LIMIT_STORE: z.enum(["MEMORY", "REDIS"]).default("MEMORY"),

  // Observability & Telemetry
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  OBSERVABILITY_PROVIDER: z.enum(["CONSOLE", "OPENTELEMETRY", "SENTRY"]).default("CONSOLE"),
});

export type ProductionEnv = z.infer<typeof productionEnvSchema>;

export interface ConfigValidationResult {
  isValid: boolean;
  infrastructureValid: boolean;
  launchReady: boolean;
  errors: string[];
  warnings: string[];
}

export function validateEnvironmentConfig(env: Record<string, string | undefined> = process.env): ConfigValidationResult {
  const isProduction = env.NODE_ENV === "production" || env.APP_ENV === "production" || env.APP_ENV === "staging";
  const errors: string[] = [];
  const warnings: string[] = [];

  const parseResult = productionEnvSchema.safeParse(env);
  if (!parseResult.success) {
    parseResult.error.issues.forEach((issue) => {
      errors.push(`Config Error on ${issue.path.join(".")}: ${issue.message}`);
    });
  }

  const values = parseResult.success ? parseResult.data : (env as any);

  // Production Safety Rules
  if (isProduction) {
    // 1. Prohibit default dev secrets
    if (values.AUTH_SECRET && (values.AUTH_SECRET.includes("insecure") || values.AUTH_SECRET.includes("dev-"))) {
      errors.push("Production cannot use insecure placeholder AUTH_SECRET");
    }

    // 2. Provider configuration verification
    if (env.APP_ENV === "staging") {
      warnings.push("Staging external providers (Moyasar, Meta WhatsApp, Unifonic, Resend, AI) are NOT_CONFIGURED (CONTRACT_TESTED). Real external credentials pending onboarding.");
    } else if (env.NODE_ENV === "production" || env.APP_ENV === "production") {
      if (values.AI_PROVIDER === "MOCK") {
        warnings.push("Production is using MOCK AI_PROVIDER. Phase 12B provider credentials pending onboarding.");
      }
      if (values.MESSAGING_PROVIDER === "MOCK") {
        warnings.push("Production is using MOCK MESSAGING_PROVIDER. Live external SMS/WhatsApp will not be delivered until Phase 12B onboarding.");
      }
      if (values.PAYMENT_PROVIDER === "MOCK") {
        warnings.push("Production is using MOCK PAYMENT_PROVIDER. Real payments disabled until Phase 12C onboarding.");
      }
    }

    // 3. If AI provider is GEMINI, key is required
    if (values.AI_PROVIDER === "GEMINI" && !values.GEMINI_API_KEY) {
      errors.push("GEMINI_API_KEY is required when AI_PROVIDER is GEMINI");
    }

    // 4. Rate limit store recommendation
    if ((env.NODE_ENV === "production" || env.APP_ENV === "production") && values.RATE_LIMIT_STORE === "MEMORY") {
      warnings.push("Production is running with in-memory rate limiting. Multi-instance clusters should configure REDIS_URL and RATE_LIMIT_STORE=REDIS.");
    }
  }

  const isLaunchReady =
    errors.length === 0 &&
    values.AI_PROVIDER !== "MOCK" &&
    values.MESSAGING_PROVIDER !== "MOCK" &&
    values.PAYMENT_PROVIDER !== "MOCK";

  return {
    isValid: errors.length === 0,
    infrastructureValid: errors.length === 0,
    launchReady: isLaunchReady,
    errors,
    warnings,
  };
}
