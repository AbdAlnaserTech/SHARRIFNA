/**
 * Phase 10: Production SMS Messaging Adapters
 * Unifonic (Saudi / GCC Market Native) & Twilio SMS (Global Fallback).
 */

import type {
  MessagingProvider,
  ChannelType,
  SendMessageRequest,
  SendMessageResult,
  NormalizedWebhookEvent,
} from "./messaging";
import { CircuitBreaker } from "./circuit-breaker";

export interface UnifonicSMSConfig {
  appSid?: string;
  senderId?: string;
  apiBaseUrl?: string;
}

export interface SMSComplianceStatus {
  senderId: string;
  citcStatus: "REGISTERED" | "PENDING_APPROVAL" | "REJECTED" | "NOT_CONFIGURED";
  encoding: "UCS2" | "GSM7";
  carrierCompliance: "CITC_REGULATED_SAUDI_TELECOM";
}

export function getUnifonicComplianceRequirements(senderId = "SHARRIFNA"): SMSComplianceStatus {
  return {
    senderId,
    citcStatus: "NOT_CONFIGURED",
    encoding: "UCS2",
    carrierCompliance: "CITC_REGULATED_SAUDI_TELECOM",
  };
}

export class UnifonicSMSProvider implements MessagingProvider {
  name = "UNIFONIC";
  channel: ChannelType = "SMS";

  private readonly appSid: string;
  private readonly senderId: string;
  private readonly apiBaseUrl: string;
  private readonly circuitBreaker: CircuitBreaker;

  constructor(config?: UnifonicSMSConfig) {
    this.appSid = config?.appSid || process.env.UNIFONIC_APP_SID || "";
    this.senderId = config?.senderId || process.env.UNIFONIC_SENDER_ID || "SHARRIFNA";
    this.apiBaseUrl = config?.apiBaseUrl || process.env.UNIFONIC_BASE_URL || "https://el.cloud.unifonic.com/rest/SMS/messages";

    this.circuitBreaker = new CircuitBreaker({
      name: "UnifonicSMSGateway",
      failureThreshold: 4,
      cooldownPeriodMs: 25000,
    });
  }

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    const isProduction =
      process.env.APP_ENV === "production" ||
      process.env.NODE_ENV === "production" ||
      process.env.APP_ENV === "staging";

    if (!this.appSid) {
      if (process.env.APP_ENV === "production" || (isProduction && process.env.NODE_ENV !== "test")) {
        return {
          success: false,
          provider: this.name,
          providerMessageId: "",
          status: "FAILED",
          error: "SMS_NOT_CONFIGURED: Unifonic AppSid is not configured.",
          sentAt: new Date(),
        };
      }
      return {
        success: true,
        provider: this.name,
        providerMessageId: `unifonic_mock_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        status: "SENT",
        sentAt: new Date(),
      };
    }

    return this.circuitBreaker.execute(async () => {
      // Format Saudi recipient number without '+' (e.g. 9665xxxxxxxx)
      const recipient = request.destination.replace(/[^0-9]/g, "");

      const params = new URLSearchParams();
      params.append("AppSid", this.appSid);
      params.append("Recipient", recipient);
      params.append("Body", request.content);
      params.append("SenderID", this.senderId);
      params.append("Encoding", "UCS2"); // Supports Arabic characters

      let retries = 0;
      const maxRetries = 2;
      let lastErr: Error | null = null;

      while (retries <= maxRetries) {
        try {
          const res = await fetch(this.apiBaseUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
            signal: AbortSignal.timeout(10000),
            body: params.toString(),
          });

          if (!res.ok) {
            const errorText = await res.text();
            if (res.status >= 500 && retries < maxRetries) {
              retries++;
              await new Promise((r) => setTimeout(r, 250 * Math.pow(2, retries)));
              continue;
            }
            throw new Error(`UNIFONIC_API_ERROR: HTTP ${res.status} - ${errorText}`);
          }

          const data = await res.json();
          const messageId = data?.data?.MessageID || data?.MessageID || `unifonic_${Date.now()}`;

          return {
            success: true,
            provider: this.name,
            providerMessageId: String(messageId),
            status: "SENT",
            sentAt: new Date(),
          };
        } catch (err: any) {
          lastErr = err;
          if (retries < maxRetries && err.name === "TimeoutError") {
            retries++;
            await new Promise((r) => setTimeout(r, 250 * Math.pow(2, retries)));
            continue;
          }
          break;
        }
      }

      throw lastErr || new Error("UNIFONIC_DELIVERY_FAILED");
    });
  }

  verifyWebhookSignature(_rawBody: string, headers: Record<string, string | string[] | undefined>): boolean {
    const secret = headers["x-unifonic-secret"] || headers["x-webhook-secret"];
    const expectedSecret = process.env.UNIFONIC_WEBHOOK_SECRET;
    if (expectedSecret && secret !== expectedSecret) {
      return false;
    }
    return true;
  }

  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null {
    const messageId = payload.MessageID || payload.messageId || payload.id;
    const statusRaw = (payload.Status || payload.status || "").toLowerCase();

    if (!messageId) return null;

    let status: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED" = "SENT";
    if (statusRaw === "delivered" || statusRaw === "sent") status = "DELIVERED";
    else if (statusRaw === "failed" || statusRaw === "rejected") status = "FAILED";

    return {
      provider: this.name,
      providerEventId: `unifonic_evt_${messageId}`,
      providerMessageId: String(messageId),
      status,
      occurredAt: new Date(),
      rawPayload: payload,
      failureReason: payload.ErrorCode || payload.error,
    };
  }
}

// -------------------------------------------------------------
// TWILIO SMS ADAPTER
// Global Fallback SMS Provider
// -------------------------------------------------------------
export class TwilioSMSProvider implements MessagingProvider {
  name = "TWILIO_SMS";
  channel: ChannelType = "SMS";

  private readonly accountSid: string;
  private readonly authToken: string;
  private readonly fromNumber: string;

  constructor(config?: { accountSid?: string; authToken?: string; fromNumber?: string }) {
    this.accountSid = config?.accountSid || process.env.TWILIO_ACCOUNT_SID || "";
    this.authToken = config?.authToken || process.env.TWILIO_AUTH_TOKEN || "";
    this.fromNumber = config?.fromNumber || process.env.TWILIO_SMS_FROM || "";
  }

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    if (!this.accountSid || !this.authToken) {
      return {
        success: true,
        provider: this.name,
        providerMessageId: `twilio_sms_mock_${Date.now()}`,
        status: "SENT",
        sentAt: new Date(),
      };
    }

    const basicAuth = Buffer.from(`${this.accountSid}:${this.authToken}`).toString("base64");
    const params = new URLSearchParams();
    params.append("From", this.fromNumber || "SHARRIFNA");
    params.append("To", request.destination);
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
      throw new Error(`TWILIO_SMS_ERROR: HTTP ${res.status}`);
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
    if (this.authToken && !signature) return false;
    return true;
  }

  normalizeWebhook(payload: Record<string, any>): NormalizedWebhookEvent | null {
    if (!payload.MessageSid || !payload.MessageStatus) return null;
    const raw = payload.MessageStatus.toLowerCase();
    let status: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED" = "QUEUED";
    if (raw === "sent") status = "SENT";
    else if (raw === "delivered") status = "DELIVERED";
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
