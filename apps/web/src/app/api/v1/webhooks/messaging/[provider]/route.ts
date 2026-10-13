import { NextResponse } from "next/server";
import {
  findRecipientByProviderMessageId,
  updateRecipientStatus,
  recordDeliveryEvent,
  getCampaignById,
  updateCampaignStatus,
} from "@sharrifna/database";
import {
  createSuccessResponse,
  createErrorResponse,
  resolveMessagingProvider,
  canTransitionStatus,
} from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ provider: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { provider: providerName } = await params;

  try {
    const rawBody = await request.text();
    const headers: Record<string, string> = {};
    request.headers.forEach((v, k) => {
      headers[k] = v;
    });

    const parsedProvider = providerName.toUpperCase();
    const channelType =
      parsedProvider.includes("SMS")
        ? "SMS"
        : parsedProvider.includes("EMAIL")
        ? "EMAIL"
        : "WHATSAPP";

    const providerAdapter = resolveMessagingProvider(channelType as any);

    // 1. Signature Verification
    const isValidSignature = providerAdapter.verifyWebhookSignature(rawBody, headers);
    if (!isValidSignature) {
      return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid webhook signature"), { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const normalized = providerAdapter.normalizeWebhook(payload);

    if (!normalized) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Webhook payload does not contain required fields"),
        { status: 400 }
      );
    }

    // 2. Find Recipient Record
    const recipient = await findRecipientByProviderMessageId(normalized.providerMessageId);
    if (!recipient) {
      // Return 200 to acknowledge webhook even if message not in system, to prevent provider retries
      return NextResponse.json(createSuccessResponse({ processed: false, reason: "Recipient not found" }));
    }

    // 3. Idempotency Check: Don't re-process duplicate provider event IDs
    try {
      await recordDeliveryEvent({
        campaignId: recipient.campaignId,
        recipientId: recipient.id,
        provider: normalized.provider,
        providerEventId: normalized.providerEventId,
        status: normalized.status as any,
        rawPayload: normalized.rawPayload,
        occurredAt: normalized.occurredAt,
      });
    } catch (err: any) {
      // Unique constraint violation on providerEventId indicates duplicate webhook event
      if (err.message && err.message.includes("Unique constraint")) {
        return NextResponse.json(createSuccessResponse({ processed: true, duplicate: true }));
      }
    }

    // 4. State Precedence Protection: Out-of-Order Handling
    const currentStatus = recipient.status;
    const newStatus = normalized.status;

    if (!canTransitionStatus(currentStatus, newStatus)) {
      // State transition rejected due to precedence (e.g. SENT arriving after DELIVERED or READ)
      return NextResponse.json(
        createSuccessResponse({
          processed: true,
          statusKept: currentStatus,
          rejectedTransition: newStatus,
          reason: "State precedence prevented regression",
        })
      );
    }

    // 5. Update Recipient Record
    const updatePayload: any = { status: newStatus };
    if (newStatus === "DELIVERED") updatePayload.deliveredAt = normalized.occurredAt;
    if (newStatus === "READ") updatePayload.readAt = normalized.occurredAt;
    if (newStatus === "FAILED" || newStatus === "BOUNCED") {
      updatePayload.failedAt = normalized.occurredAt;
      updatePayload.failureReason = normalized.failureReason || "Provider delivery rejection";
    }

    await updateRecipientStatus(recipient.id, updatePayload);

    // 6. Recalculate Aggregates on Campaign
    const campaign = await getCampaignById(recipient.campaignId);
    if (campaign && campaign.recipients) {
      const deliveredCount = campaign.recipients.filter((r: any) => r.status === "DELIVERED" || r.status === "READ").length;
      const readCount = campaign.recipients.filter((r: any) => r.status === "READ").length;
      const failedCount = campaign.recipients.filter((r: any) => r.status === "FAILED" || r.status === "BOUNCED").length;

      await updateCampaignStatus(campaign.id, campaign.status, {
        delivered: deliveredCount,
        read: readCount,
        failed: failedCount,
      });
    }

    return NextResponse.json(
      createSuccessResponse({
        processed: true,
        recipientId: recipient.id,
        newStatus,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Webhook processing failed"),
      { status: 500 }
    );
  }
}
