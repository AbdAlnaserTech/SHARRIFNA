import { z } from "zod";

export * from "./payment-provider";
export * from "./moyasar-adapter";
export * from "./ai-gateway";
export * from "./ai-invitation-gateway";
export * from "./ai-anthropic";
export * from "./ai-openai";
export * from "./ai-router";
export * from "./messaging";
export * from "./whatsapp-provider";
export * from "./sms-provider";
export * from "./email-provider";
export * from "./storage-provider";
export * from "./circuit-breaker";
export * from "./plans";
export * from "./config";
export * from "./logger";
export * from "./rate-limit";
export * from "./observability";
export * from "./webhook-adapters";
export * from "./production-readiness";
export * from "./invitation-tokens";
export * from "./invitation-layers";
export * from "./event-operations";
export * from "./sector-profiles";
export * from "./venue-seating";
export * from "./wedding-themes";
export * from "./invitation-render-data";
export * from "./occasion-worlds";
export * from "./ai-concierge";
export * from "./ai-copywriter";
export * from "./business-circle";
export * from "./anime-storyboards";
export * from "./ai-credits-policy";
export * from "./zatca-qr";
export * from "./invitation-activities";

// Environment Schema
export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url().optional(),
  AUTH_SECRET: z.string().min(16).optional(),
  AUTH_SESSION_EXPIRY_SECONDS: z.coerce.number().default(604800),
  PAYMENT_PROVIDER: z.enum(["MOCK", "STRIPE", "MOYASAR", "HYPERPAY"]).default("MOCK"),
  MESSAGING_PROVIDER: z.enum(["MOCK", "UNIFONIC", "META_WHATSAPP", "RESEND"]).default("MOCK"),
  AI_PROVIDER: z.enum(["MOCK", "GEMINI", "ANTHROPIC", "OPENAI"]).default("MOCK"),
  STORAGE_PROVIDER: z.enum(["MOCK", "S3", "R2", "GCS"]).default("MOCK"),
});

export type Env = z.infer<typeof envSchema>;

// Standard API Response Envelope Contracts
export interface ApiResponseMeta {
  timestamp: string;
  requestId: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: ApiResponseMeta;
}

export interface ApiErrorDetail {
  field?: string;
  issue: string;
}

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMIT_EXCEEDED"
  | "INTERNAL_SERVER_ERROR"
  | "INTERNAL_ERROR"
  | "INVALID_QR_TOKEN"
  | "ALREADY_CHECKED_IN"
  | "CAPACITY_EXCEEDED"
  | "QUOTA_EXCEEDED"
  | "PAYMENT_FAILED"
  | "INSUFFICIENT_AI_CREDITS"
  | "CUSTOM_QUOTE_REQUIRED"
  | "EXPORT_TOO_LARGE"
  | "SERVICE_UNAVAILABLE";

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details?: ApiErrorDetail[];
  };
  meta: ApiResponseMeta;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// Factory functions for creating standard envelopes
export function createSuccessResponse<T>(data: T, requestId = "req_" + Date.now()): ApiSuccessResponse<T> {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      requestId,
    },
  };
}

export function createErrorResponse(
  code: ApiErrorCode,
  message: string,
  details?: ApiErrorDetail[],
  requestId = "req_" + Date.now()): ApiErrorResponse {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
    meta: {
      timestamp: new Date().toISOString(),
      requestId,
    },
  };
}

// Brand & Localization Constants
export const BRAND_EN = "INVAILIX";
export const BRAND_AR = "إنفايليكس";

// Official Dark Luxury Brand Palette (Immutable core design system)
export const BRAND_PALETTE = {
  BACKGROUND_CANVAS: "#1B1B1B", // Dark Charcoal
  HEADER_FOOTER: "#0C0A0A",     // Deep Black Canvas
  CARD_SURFACE: "#252322",      // Warm Dark Gray
  PRIMARY_GOLD: "#BC9368",      // Official Primary Brand Gold Accent
  LIGHT_GOLD: "#D5B490",        // Light Gold Accent
  BRONZE: "#977351",            // Bronze Accent
  DEEP_BRONZE: "#77583B",       // Deep Bronze Accent
  TEXT_PRIMARY: "#FFFFFF",      // Crisp White for Headings & Text
  TEXT_SECONDARY: "#D4D0CD",    // Soft Off-White for Body Text
  WARM_BEIGE: "#E4D3C4",        // Warm Beige
  BORDER_MUTED: "#5A5759",      // Structural Borders
} as const;

// Semantic Status Colors (Used STRICTLY for feedback/RSVP/telemetry states, NEVER as primary brand colors)
export const SEMANTIC_STATUS_COLORS = {
  SUCCESS_RSVP: "#34C759",   // Confirmed attendance / Success
  DANGER_DECLINE: "#FF3B30", // Declined attendance / Errors
  WARNING_PENDING: "#FF9500",// Pending response / Warnings
  INFO_NEUTRAL: "#0A84FF",   // Informational states
} as const;

export const HERO_TITLE_AR = "من أول دعوة إلى تجربة استثنائية";
export const HERO_DESC_AR = "صمّم دعوتك بالذكاء الاصطناعي، وأدر ضيوفك وتفاصيل مناسبتك بكل سهولة.";
export const HERO_CTA_PRIMARY_AR = "ابدأ التصميم الآن";
export const HERO_CTA_SECONDARY_AR = "مشاهدة العرض التوضيحي";
export const TEMPLATES_SECTION_TITLE_AR = "دعوات استثنائية لتجارب لا تُنسى";

// Supported Locales
export type Locale = "ar" | "en";
export type Direction = "rtl" | "ltr";

export const DEFAULT_LOCALE: Locale = "ar";
export const DEFAULT_DIRECTION: Direction = "rtl";

export function getDirectionForLocale(locale: Locale): Direction {
  return locale === "ar" ? "rtl" : "ltr";
}
