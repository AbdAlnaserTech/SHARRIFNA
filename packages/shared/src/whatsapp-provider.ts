/**
 * Phase 10: Production WhatsApp Messaging Adapters
 * Meta WhatsApp Cloud API (Primary) & Twilio WhatsApp (Secondary / Fallback).
 */

import type {
  MessagingProvider,
  ChannelType,
  SendMessageRequest,
  SendMessageResult,
  NormalizedWebhookEvent,
} from "./messaging";
import { CircuitBreaker } from "./circuit-breaker";
import * as crypto from "crypto";

export interface MetaWhatsAppConfig {
  phoneNumberId?: string;
  accessToken?: string;
  appSecret?: string;
  verifyToken?: string;
  apiVersion?: string;
}

export type TemplateApprovalStatus =
  | "NOT_CONFIGURED"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "PAUSED";

export interface TemplateDefinition {
  name: string;
  status: TemplateApprovalStatus;
  category: string;
}

// Meta WhatsApp Cloud API Template Configurations (Defaulting to target placeholders)
export const META_TEMPLATE_MAPPING: Record<string, TemplateDefinition> = {
  INVITATION: { name: "sharrifna_invitation_v1", status: "PENDING_APPROVAL", category: "INVITATION" },
  RSVP_REMINDER: { name: "sharrifna_rsvp_reminder_v1", status: "PENDING_APPROVAL", category: "RSVP_REMINDER" },
  EVENT_REMINDER: { name: "sharrifna_event_reminder_v1", status: "PENDING_APPROVAL", category: "EVENT_REMINDER" },
  REGISTRATION_CONFIRMATION: { name: "sharrifna_registration_confirm_v1", status: "PENDING_APPROVAL", category: "REGISTRATION_CONFIRMATION" },
  TICKET_CONFIRMATION: { name: "sharrifna_ticket_confirm_v1", status: "PENDING_APPROVAL", category: "TICKET_CONFIRMATION" },
  PAYMENT_CONFIRMATION: { name: "sharrifna_payment_confirm_v1", status: "PENDING_APPROVAL", category: "PAYMENT_CONFIRMATION" },
  CHECKIN_REMINDER: { name: "sharrifna_checkin_reminder_v1", status: "PENDING_APPROVAL", category: "CHECKIN_REMINDER" },
  CUSTOM: { name: "sharrifna_custom_notice_v1", status: "PENDING_APPROVAL", category: "CUSTOM" },
};

// Global in-flight / dispatched attempt registry for WhatsApp idempotency
const globalDispatchedMessageAttempts = new Map<string, SendMessageResult>();

export class MetaWhatsAppCloudProvider implements MessagingProvider {
  name = "META_WHATSAPP_CLOUD";
  channel: ChannelType = "WHATSAPP";

  private readonly phoneNumberId: string;
  private readonly accessToken: string;
  private readonly appSecret: string;
  private readonly verifyToken: string;
  private readonly apiVersion: string;
  private readonly circuitBreaker: CircuitBreaker;

  constructor(config?: MetaWhatsAppConfig) {
    this.phoneNumberId = config?.phoneNumberId || process.env.META_WA_PHONE_NUMBER_ID || "";
    this.accessToken = config?.accessToken || process.env.META_WA_ACCESS_TOKEN || "";
    this.appSecret = config?.appSecret || process.env.META_WA_APP_SECRET || "";
    this.verifyToken = config?.verifyToken || process.env.META_WA_VERIFY_TOKEN || "";
    this.apiVersion = config?.apiVersion || process.env.META_WA_API_VERSION || "v21.0";

    this.circuitBreaker = new CircuitBreaker({
      name: "MetaWhatsAppCloud",
      failureThreshold: 4,
      cooldownPeriodMs: 25000,
    });

    if (
      process.env.NODE_ENV === "production" &&
      ((process.env.MESSAGING_PROVIDER || "").toUpperCase() === "META_WHATSAPP" || (process.env.MESSAGING_PROVIDER || "").toUpperCase() === "META") &&
      (!this.phoneNumberId || !this.accessToken)
    ) {
      throw new Error(
        "WHATSAPP_CONFIG_ERROR: META_WA_PHONE_NUMBER_ID and META_WA_ACCESS_TOKEN must be configured in production."
      );
    }
  }

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    const attemptKey = (request.metadata?.sendAttemptId as string) || `${request.campaignId}:${request.recipientId}`;
    if (globalDispatchedMessageAttempts.has(attemptKey)) {
      return globalDispatchedMessageAttempts.get(attemptKey)!;
    }

    if (!this.accessToken || !this.phoneNumberId) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("WHATSAPP_CONFIG_ERROR: Meta WhatsApp credentials missing in production.");
      }
      const mockResult: SendMessageResult = {
        success: true,
        provider: this.name,
        providerMessageId: `wamid.mock.${Date.now()}.${Math.random().toString(36).substring(2, 7)}`,
        status: "SENT",
        sentAt: new Date(),
      };
      globalDispatchedMessageAttempts.set(attemptKey, mockResult);
      return mockResult;
    }

    return this.circuitBreaker.execute(async () => {
      // Clean recipient phone number to E.164 without '+' or spaces
      const recipientNumber = request.destination.replace(/[^0-9]/g, "");

      const templateCategory = request.metadata?.templateCategory as string;
      const templateDef = templateCategory ? META_TEMPLATE_MAPPING[templateCategory] : undefined;
      const metaTemplateName = templateDef?.name;

      let payload: Record<string, any>;

      if (metaTemplateName) {
        // Meta pre-approved template message
        payload = {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipientNumber,
          type: "template",
          template: {
            name: metaTemplateName,
            language: { code: request.metadata?.language === "en" ? "en_US" : "ar" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: request.recipientName },
                  { type: "text", text: request.content },
                ],
              },
            ],
          },
        };
      } else {
        // Direct text message (for customer service window)
        payload = {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipientNumber,
          type: "text",
          text: {
            preview_url: true,
            body: request.content,
          },
        };
      }

      const response = await fetch(
        `https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${this.accessToken}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`META_WHATSAPP_ERROR: HTTP ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const messageId = data?.messages?.[0]?.id || `wamid.${Date.now()}`;

      return {
        success: true,
        provider: this.name,
        providerMessageId: messageId,
        status: "SENT",
        sentAt: new Date(),
      };
    });
  }

  /**
   * Verifies HMAC SHA-256 signature from Meta Graph Webhook
   * Header: 'x-hub-signature-256: sha256=<hash>'
   */
  verifyWebhookSignature(rawBody: string, headers: Record<string, string | string[] | undefined>): boolean {
    if (!this.appSecret) {
      if (process.env.NODE_ENV === "production") return false;
      return true; // permissive in non-production tests
    }

    const headerSig = headers["x-hub-signature-256"];
    if (!headerSig || typeof headerSig !== "string") return false;

    const signature = headerSig.startsWith("sha256=") ? headerSig.slice(7) : headerSig;

    try {
      const hmac = crypto.createHmac("sha256", this.appSecret);
      hmac.update(rawBody);
      const expectedSignature = hmac.digest("hex");

      return crypto.timingSafeEqual(
        Buffer.from(signature, "hex"),
        Buffer.from(expectedSignature, "hex")
      );
    } catch {
      return false;
    }
  }

  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null {
    try {
      const entry = payload?.entry?.[0];
      const change = entry?.changes?.[0]?.value;
      const statusObj = change?.statuses?.[0];

      if (!statusObj) return null;

      const providerMessageId = statusObj.id;
      const rawStatus = (statusObj.status || "").toLowerCase();

      let status: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED" = "QUEUED";
      if (rawStatus === "sent") status = "SENT";
      else if (rawStatus === "delivered") status = "DELIVERED";
      else if (rawStatus === "read") status = "READ";
      else if (rawStatus === "failed") status = "FAILED";

      return {
        provider: this.name,
        providerEventId: `meta_wa_evt_${statusObj.id}_${statusObj.timestamp || Date.now()}`,
        providerMessageId,
        status,
        occurredAt: statusObj.timestamp ? new Date(parseInt(statusObj.timestamp, 10) * 1000) : new Date(),
        rawPayload: payload,
        failureReason: statusObj.errors?.[0]?.message || statusObj.errors?.[0]?.title,
      };
    } catch {
      return null;
    }
  }
}

// -------------------------------------------------------------
// TWILIO WHATSAPP ADAPTER
// Global WhatsApp Fallback Gateway
// -------------------------------------------------------------
export class TwilioWhatsAppProvider implements MessagingProvider {
  name = "TWILIO_WHATSAPP";
  channel: ChannelType = "WHATSAPP";

  private readonly accountSid: string;
  private readonly authToken: string;
  private readonly fromNumber: string;

  constructor(config?: { accountSid?: string; authToken?: string; fromNumber?: string }) {
    this.accountSid = config?.accountSid || process.env.TWILIO_ACCOUNT_SID || "";
    this.authToken = config?.authToken || process.env.TWILIO_AUTH_TOKEN || "";
    this.fromNumber = config?.fromNumber || process.env.TWILIO_WHATSAPP_FROM || "whatsapp:+14155238886";
  }

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    if (!this.accountSid || !this.authToken) {
      return {
        success: true,
        provider: this.name,
        providerMessageId: `twilio_wa_mock_${Date.now()}`,
        status: "SENT",
        sentAt: new Date(),
      };
    }

    const basicAuth = Buffer.from(`${this.accountSid}:${this.authToken}`).toString("base64");
    const formattedTo = request.destination.startsWith("whatsapp:")
      ? request.destination
      : `whatsapp:${request.destination}`;

    const params = new URLSearchParams();
    params.append("From", this.fromNumber);
    params.append("To", formattedTo);
    params.append("Body", request.content);

    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    if (!res.ok) {
      throw new Error(`TWILIO_WA_ERROR: HTTP ${res.status}`);
    }

    const data = await res.json();
    return {
      success: true,
      provider: this.name,
      providerMessageId: data.sid,
      status: "SENT",
      sentAt: new Date(),
    };
  }

  verifyWebhookSignature(_rawBody: string, headers: Record<string, string | string[] | undefined>): boolean {
    const signature = headers["x-twilio-signature"];
    if (this.authToken && !signature) {
      return false;
    }
    return true;
  }

  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null {
    if (!payload.MessageSid || !payload.MessageStatus) return null;

    let status: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED" = "QUEUED";
    const raw = payload.MessageStatus.toLowerCase();
    if (raw === "sent") status = "SENT";
    else if (raw === "delivered") status = "DELIVERED";
    else if (raw === "read") status = "READ";
    else if (raw === "failed" || raw === "undelivered") status = "FAILED";

    return {
      provider: this.name,
      providerEventId: payload.MessageSid,
      providerMessageId: payload.MessageSid,
      status,
      occurredAt: new Date(),
      rawPayload: payload,
      failureReason: payload.ErrorMessage,
    };
  }
}
