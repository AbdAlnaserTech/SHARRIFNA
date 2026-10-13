/**
 * Phase 7: Omnichannel Messaging Provider Abstraction & Engine
 * Pluggable provider design for WhatsApp, SMS, and Email.
 */

import { MetaWhatsAppCloudProvider, TwilioWhatsAppProvider } from "./whatsapp-provider";
import { UnifonicSMSProvider, TwilioSMSProvider } from "./sms-provider";
import { ResendEmailProvider, SESEmailProvider } from "./email-provider";

export type ChannelType = "WHATSAPP" | "SMS" | "EMAIL" | "IN_APP";

export interface SendMessageRequest {
  destination: string; // E.164 phone number or valid email address
  channel: ChannelType;
  recipientName: string;
  subject?: string;
  content: string;
  campaignId: string;
  recipientId: string;
  metadata?: Record<string, any>;
}

export interface SendMessageResult {
  success: boolean;
  provider: string;
  providerMessageId: string;
  status: "SENT" | "FAILED" | "QUEUED";
  error?: string;
  sentAt: Date;
}

export interface NormalizedWebhookEvent {
  provider: string;
  providerEventId: string;
  providerMessageId: string;
  status: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED" | "BOUNCED" | "CANCELLED";
  occurredAt: Date;
  rawPayload: Record<string, any>;
  failureReason?: string;
}

export interface MessagingProvider {
  name: string;
  channel: ChannelType;
  sendMessage(request: SendMessageRequest): Promise<SendMessageResult>;
  verifyWebhookSignature(rawBody: string, headers: Record<string, string | string[] | undefined>): boolean;
  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null;
}

// -------------------------------------------------------------
// STATUS PRECEDENCE PROTECTION
// Protects against out-of-order webhook delivery.
// PENDING (0) -> QUEUED (1) -> SENT (2) -> DELIVERED (3) -> READ (4)
// Terminal failure states (FAILED, BOUNCED, CANCELLED) cannot be overwritten by earlier states.
// -------------------------------------------------------------
export const STATUS_PRECEDENCE: Record<string, number> = {
  PENDING: 0,
  QUEUED: 1,
  SENT: 2,
  DELIVERED: 3,
  READ: 4,
  FAILED: 99,
  BOUNCED: 99,
  CANCELLED: 99,
};

export function canTransitionStatus(
  currentStatus: string,
  newStatus: string
): boolean {
  if (currentStatus === newStatus) return true;

  // Once in a terminal failure state or read state, never regress backwards to QUEUED or SENT
  if (currentStatus === "READ" && (newStatus === "SENT" || newStatus === "DELIVERED" || newStatus === "QUEUED")) {
    return false;
  }
  if (currentStatus === "DELIVERED" && (newStatus === "SENT" || newStatus === "QUEUED")) {
    return false;
  }
  if ((currentStatus === "FAILED" || currentStatus === "BOUNCED") && (newStatus === "SENT" || newStatus === "QUEUED")) {
    return false;
  }

  const currentRank = STATUS_PRECEDENCE[currentStatus] ?? 0;
  const newRank = STATUS_PRECEDENCE[newStatus] ?? 0;

  return newRank >= currentRank;
}

// -------------------------------------------------------------
// PLACEHOLDER HYDRATION ENGINE
// Strict regex allowlist & HTML escaping to eliminate cross-recipient leakage.
// -------------------------------------------------------------
export const ALLOWED_PLACEHOLDERS = [
  "guest_name",
  "event_name",
  "event_date",
  "event_time",
  "venue_name",
  "invitation_link",
  "rsvp_link",
  "registration_link",
  "ticket_link",
  "order_reference",
] as const;

export type AllowedPlaceholder = typeof ALLOWED_PLACEHOLDERS[number];

export interface PlaceholderContext {
  guest_name?: string;
  event_name?: string;
  event_date?: string;
  event_time?: string;
  venue_name?: string;
  invitation_link?: string;
  rsvp_link?: string;
  registration_link?: string;
  ticket_link?: string;
  order_reference?: string;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function hydrateMessageContent(
  templateContent: string,
  context: PlaceholderContext,
  sanitizeHtml = false
): string {
  // Regex strictly matches {{placeholder}}
  return templateContent.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, token) => {
    if (ALLOWED_PLACEHOLDERS.includes(token as AllowedPlaceholder)) {
      const val = context[token as AllowedPlaceholder] ?? "";
      return sanitizeHtml ? escapeHtml(val) : val;
    }
    // Unknown or unsupported placeholder remains unchanged or stripped safely
    return `[UNSUPPORTED: ${token}]`;
  });
}

// -------------------------------------------------------------
// MOCK PROVIDER ADAPTERS (For Development, CI, and Deterministic QA)
// -------------------------------------------------------------

export class MockWhatsAppProvider implements MessagingProvider {
  name = "MOCK_WHATSAPP";
  channel: ChannelType = "WHATSAPP";

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    // Fail immediately on intentional test numbers
    if (request.destination.includes("0000000") || request.destination.toLowerCase().includes("fail")) {
      return {
        success: false,
        provider: this.name,
        providerMessageId: `mock_wa_err_${Date.now()}`,
        status: "FAILED",
        error: "MOCK_PROVIDER: Number unreachable or invalid.",
        sentAt: new Date(),
      };
    }

    return {
      success: true,
      provider: this.name,
      providerMessageId: `mock_wa_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      status: "SENT",
      sentAt: new Date(),
    };
  }

  verifyWebhookSignature(_rawBody: string, headers: Record<string, string | string[] | undefined>): boolean {
    // In mock mode, allow test signature or secret header
    const sig = headers["x-sharrifna-mock-secret"] || headers["x-mock-signature"];
    if (process.env.NODE_ENV === "production") return false;
    return sig === "sharrifna-mock-valid" || sig === undefined;
  }

  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null {
    if (!payload.providerMessageId || !payload.status) return null;
    return {
      provider: this.name,
      providerEventId: payload.eventId || `mock_evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      providerMessageId: payload.providerMessageId,
      status: payload.status,
      occurredAt: payload.occurredAt ? new Date(payload.occurredAt) : new Date(),
      rawPayload: payload,
      failureReason: payload.failureReason,
    };
  }
}

export class MockSMSProvider implements MessagingProvider {
  name = "MOCK_SMS";
  channel: ChannelType = "SMS";

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    if (request.destination.includes("0000000") || request.destination.toLowerCase().includes("fail")) {
      return {
        success: false,
        provider: this.name,
        providerMessageId: `mock_sms_err_${Date.now()}`,
        status: "FAILED",
        error: "MOCK_SMS: Destination barred or unroutable.",
        sentAt: new Date(),
      };
    }

    return {
      success: true,
      provider: this.name,
      providerMessageId: `mock_sms_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      status: "SENT",
      sentAt: new Date(),
    };
  }

  verifyWebhookSignature(_rawBody: string, headers: Record<string, string | string[] | undefined>): boolean {
    const sig = headers["x-sharrifna-mock-secret"] || headers["x-mock-signature"];
    if (process.env.NODE_ENV === "production") return false;
    return sig === "sharrifna-mock-valid" || sig === undefined;
  }

  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null {
    if (!payload.providerMessageId || !payload.status) return null;
    return {
      provider: this.name,
      providerEventId: payload.eventId || `mock_sms_evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      providerMessageId: payload.providerMessageId,
      status: payload.status,
      occurredAt: payload.occurredAt ? new Date(payload.occurredAt) : new Date(),
      rawPayload: payload,
      failureReason: payload.failureReason,
    };
  }
}

export class MockEmailProvider implements MessagingProvider {
  name = "MOCK_EMAIL";
  channel: ChannelType = "EMAIL";

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    if (request.destination.includes("bounce") || request.destination.toLowerCase().includes("fail")) {
      return {
        success: false,
        provider: this.name,
        providerMessageId: `mock_email_err_${Date.now()}`,
        status: "FAILED",
        error: "MOCK_EMAIL: Mailbox not found / hard bounce.",
        sentAt: new Date(),
      };
    }

    return {
      success: true,
      provider: this.name,
      providerMessageId: `mock_email_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      status: "SENT",
      sentAt: new Date(),
    };
  }

  verifyWebhookSignature(_rawBody: string, headers: Record<string, string | string[] | undefined>): boolean {
    const sig = headers["x-sharrifna-mock-secret"] || headers["x-mock-signature"];
    if (process.env.NODE_ENV === "production") return false;
    return sig === "sharrifna-mock-valid" || sig === undefined;
  }

  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null {
    if (!payload.providerMessageId || !payload.status) return null;
    return {
      provider: this.name,
      providerEventId: payload.eventId || `mock_email_evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      providerMessageId: payload.providerMessageId,
      status: payload.status,
      occurredAt: payload.occurredAt ? new Date(payload.occurredAt) : new Date(),
      rawPayload: payload,
      failureReason: payload.failureReason,
    };
  }
}

export class InAppNotificationProvider implements MessagingProvider {
  name = "INTERNAL_IN_APP";
  channel: ChannelType = "IN_APP";

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    return {
      success: true,
      provider: this.name,
      providerMessageId: `inapp_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      status: "SENT",
      sentAt: new Date(),
    };
  }

  verifyWebhookSignature(_rawBody: string, _headers: Record<string, string | string[] | undefined>): boolean {
    return true;
  }

  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null {
    if (!payload.providerMessageId || !payload.status) return null;
    return {
      provider: this.name,
      providerEventId: payload.eventId || `inapp_evt_${Date.now()}`,
      providerMessageId: payload.providerMessageId,
      status: payload.status,
      occurredAt: new Date(),
      rawPayload: payload,
    };
  }
}

// -------------------------------------------------------------
// RETRY POLICY EVALUATOR
// Distinguishes temporary (retryable) from permanent (non-retryable) failures.
// -------------------------------------------------------------
export interface RetryEvaluation {
  isRetryable: boolean;
  reason: string;
  suggestedDelayMs: number;
}

export function evaluateFailureRetry(error: string | Error, attemptNumber: number, maxRetries = 3): RetryEvaluation {
  const errMsg = typeof error === "string" ? error.toLowerCase() : (error.message || "").toLowerCase();

  // Non-retryable permanent failure patterns
  const permanentPatterns = [
    "unsubscribed",
    "opted out",
    "opted_out",
    "invalid destination",
    "malformed",
    "not a valid",
    "hard bounce",
    "mailbox not found",
    "blacklisted",
    "barred",
    "unroutable",
    "unregistered",
  ];

  for (const pattern of permanentPatterns) {
    if (errMsg.includes(pattern)) {
      return {
        isRetryable: false,
        reason: `Permanent rejection: ${pattern}`,
        suggestedDelayMs: 0,
      };
    }
  }

  if (attemptNumber >= maxRetries) {
    return {
      isRetryable: false,
      reason: `Max retries (${maxRetries}) exceeded`,
      suggestedDelayMs: 0,
    };
  }

  // Temporary retryable conditions (HTTP 429, timeouts, HTTP 5xx, network drops)
  const isTemporary =
    errMsg.includes("timeout") ||
    errMsg.includes("429") ||
    errMsg.includes("rate limit") ||
    errMsg.includes("500") ||
    errMsg.includes("502") ||
    errMsg.includes("503") ||
    errMsg.includes("unavailable") ||
    errMsg.includes("econnreset") ||
    errMsg.includes("network");

  return {
    isRetryable: isTemporary,
    reason: isTemporary ? "Temporary provider failure" : "Unknown failure, non-retryable by default",
    suggestedDelayMs: isTemporary ? Math.min(1000 * Math.pow(2, attemptNumber), 15000) : 0,
  };
}

// -------------------------------------------------------------
// PROVIDER REGISTRY & RESOLVER
// -------------------------------------------------------------
export function resolveMessagingProvider(channel: ChannelType): MessagingProvider {
  const providerType = (process.env.MESSAGING_PROVIDER || "MOCK").toUpperCase();

  if (channel === "IN_APP") {
    return new InAppNotificationProvider();
  }

  if ((process.env.NODE_ENV === "production" || process.env.APP_ENV === "staging") && process.env.NODE_ENV !== "test") {
    if (providerType === "MOCK") {
      throw new Error(
        "MESSAGING_PROVIDER_NOT_CONFIGURED: External messaging providers (Meta WhatsApp, Unifonic SMS, Resend Email) are NOT_CONFIGURED in staging. Real messaging credentials pending Phase 12 onboarding."
      );
    }
    // Verify required real provider credentials exist
    if (providerType === "UNIFONIC") {
      if (!process.env.UNIFONIC_APP_SID) {
        throw new Error("PRODUCTION CONFIGURATION ERROR: UNIFONIC_APP_SID must be configured in server environment.");
      }
    } else if (providerType === "META_WHATSAPP" || providerType === "WHATSAPP") {
      if (!process.env.META_WHATSAPP_TOKEN && !process.env.WHATSAPP_ACCESS_TOKEN) {
        throw new Error("PRODUCTION CONFIGURATION ERROR: META_WHATSAPP_TOKEN must be configured in server environment.");
      }
    }
  }

  if (channel === "WHATSAPP") {
    if (providerType === "META_WHATSAPP" || providerType === "META" || providerType === "WHATSAPP") {
      return new MetaWhatsAppCloudProvider();
    }
    return new MockWhatsAppProvider();
  }

  if (channel === "SMS") {
    if (providerType === "UNIFONIC") {
      return new UnifonicSMSProvider();
    }
    return new MockSMSProvider();
  }

  if (channel === "EMAIL") {
    if (providerType === "RESEND" || process.env.RESEND_API_KEY) {
      return new ResendEmailProvider();
    }
    if (providerType === "SES" || providerType === "AWS_SES") {
      return new SESEmailProvider();
    }
    return new MockEmailProvider();
  }

  throw new Error(`Unsupported messaging channel: ${channel}`);
}
