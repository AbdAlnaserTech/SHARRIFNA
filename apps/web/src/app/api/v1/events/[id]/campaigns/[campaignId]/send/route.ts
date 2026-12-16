import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getEventById,
  getCampaignById,
  updateCampaignStatus,
  createMessageRecipientsBatch,
  updateRecipientStatus,
  getGuestsByEvent,
  getRegistrationsByEvent,
  getTicketsByEvent,
  getCommunicationPreference,
  logAudit,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import {
  createSuccessResponse,
  createErrorResponse,
  resolveMessagingProvider,
  hydrateMessageContent,
  PlaceholderContext,
} from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string; campaignId: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id, campaignId } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
  }

  // RBAC: STAFF role is strictly denied from triggering campaign mass sends
  if (session.role === "STAFF") {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "Staff role is not authorized to dispatch message campaigns."),
      { status: 403 }
    );
  }

  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as any,
      },
      event.organizationId
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  // Enforce Organization Active Status
  try {
    const { verifyOrganizationActive, getPlatformSetting } = await import("@sharrifna/database");
    await verifyOrganizationActive(event.organizationId);

    // Feature Flag Enforcement: MESSAGING_ENABLED (Operational Emergency Control)
    const messagingFlag = await getPlatformSetting("MESSAGING_ENABLED", "true");
    if (messagingFlag === "false") {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", "FEATURE_FLAG_DISABLED: Messaging system is currently disabled by platform administrators."),
        { status: 403 }
      );
    }
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  const campaign = await getCampaignById(campaignId);
  if (!campaign || campaign.eventId !== id) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Campaign not found"), { status: 404 });
  }

  // Idempotency: Prevent re-sending a completed or actively processing campaign
  if (campaign.status === "COMPLETED" || campaign.status === "PROCESSING") {
    return NextResponse.json(
      createErrorResponse("CONFLICT", `Campaign is already in status '${campaign.status}'. Re-sending is not allowed.`),
      { status: 409 }
    );
  }

  try {
    // 1. Resolve Target Audience
    const channel = campaign.channel as "WHATSAPP" | "SMS" | "EMAIL";
  const rawRecipients: Array<{
    guestId?: string;
    registrationId?: string;
    ticketId?: string;
    destination: string;
    recipientName: string;
    context: PlaceholderContext;
  }> = [];

  const hostUrl = process.env.NEXT_PUBLIC_APP_URL || "https://invailix.vercel.app";

  if (campaign.targetAudience === "REGISTRANTS") {
    const regs = await getRegistrationsByEvent(id);
    for (const r of regs) {
      if (r.status !== "ACTIVE") continue;
      const destination = channel === "EMAIL" ? r.email : r.mobile;
      if (!destination) continue;

      rawRecipients.push({
        registrationId: r.id,
        destination,
        recipientName: r.name,
        context: {
          guest_name: r.name,
          event_name: event.name || "الفعالية",
          event_date: event.startDateTime ? new Date(event.startDateTime).toLocaleDateString("ar-SA") : "",
          event_time: event.startDateTime ? new Date(event.startDateTime).toLocaleTimeString("ar-SA") : "",
          venue_name: event.venueName || "الموقع المحدد",
          registration_link: `${hostUrl}/r/${r.publicReference}`,
          order_reference: r.publicReference,
        },
      });
    }
  } else if (campaign.targetAudience === "TICKET_HOLDERS") {
    const tickets = await getTicketsByEvent(id);
    for (const t of tickets) {
      if (t.status !== "VALID") continue;
      const destination = channel === "EMAIL" ? (t.order?.email || t.holderName) : (t.order?.mobile || "");
      if (!destination) continue;

      rawRecipients.push({
        ticketId: t.id,
        destination,
        recipientName: t.holderName,
        context: {
          guest_name: t.holderName,
          event_name: event.name || "الفعالية",
          event_date: event.startDateTime ? new Date(event.startDateTime).toLocaleDateString("ar-SA") : "",
          event_time: event.startDateTime ? new Date(event.startDateTime).toLocaleTimeString("ar-SA") : "",
          venue_name: event.venueName || "الموقع المحدد",
          ticket_link: `${hostUrl}/tickets/${t.publicReference}`,
          order_reference: t.order?.orderNumber || t.publicReference,
        },
      });
    }
  } else {
    // Guest-based audience
    const guests = await getGuestsByEvent(id);
    for (const g of guests) {
      // Filter by sub-audience
      if (campaign.targetAudience === "CONFIRMED" && g.rsvpStatus !== "CONFIRMED") continue;
      if (campaign.targetAudience === "DECLINED" && g.rsvpStatus !== "DECLINED") continue;
      if (campaign.targetAudience === "NO_RESPONSE" && (g.rsvpStatus !== "PENDING" || !g.neverResponded)) continue;
      if (campaign.targetAudience === "GROUP" && campaign.targetGroupId && g.guestGroupId !== campaign.targetGroupId) continue;

      const destination = channel === "EMAIL" ? g.email : g.mobile;
      if (!destination) continue;

      const invitationLink = `${hostUrl}/i/${event.slug || event.id}?guest=${g.id}`;
      const rsvpLink = `${hostUrl}/rsvp/${event.slug || event.id}?guest=${g.id}`;

      rawRecipients.push({
        guestId: g.id,
        destination,
        recipientName: g.name,
        context: {
          guest_name: g.name,
          event_name: event.name || "الفعالية",
          event_date: event.startDateTime ? new Date(event.startDateTime).toLocaleDateString("ar-SA") : "",
          event_time: event.startDateTime ? new Date(event.startDateTime).toLocaleTimeString("ar-SA") : "",
          venue_name: event.venueName || "الموقع المحدد",
          invitation_link: invitationLink,
          rsvp_link: rsvpLink,
        },
      });
    }
  }

  // 2. Check Opt-Out Communication Preferences
  const eligibleRecipients: typeof rawRecipients = [];
  for (const r of rawRecipients) {
    const pref = await getCommunicationPreference(id, r.destination, channel as any);
    if (!pref || !pref.optedOut) {
      eligibleRecipients.push(r);
    }
  }

  if (eligibleRecipients.length === 0) {
    await updateCampaignStatus(campaignId, "COMPLETED", { total: 0, sent: 0, failed: 0 });
    return NextResponse.json(
      createSuccessResponse({ message: "No eligible recipients found matching criteria or all opted out.", campaignId })
    );
  }

  // 3. Early Messaging Provider Check (Honest Staging Configuration Gate)
  let provider;
  try {
    provider = resolveMessagingProvider(channel);
  } catch (err: any) {
    if (err.message?.includes("MESSAGING_PROVIDER_NOT_CONFIGURED") || err.message?.includes("NOT_CONFIGURED")) {
      return NextResponse.json(
        createErrorResponse("INTERNAL_SERVER_ERROR", err.message),
        { status: 503 }
      );
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }

  // 4. Hydrate Personalized Content & Create Recipient Snapshots (Strict Isolation)
  const recipientsData = eligibleRecipients.map((r) => {
    const renderedContent = hydrateMessageContent(campaign.content, r.context);
    const renderedSubject = campaign.subject ? hydrateMessageContent(campaign.subject, r.context) : undefined;
    return {
      guestId: r.guestId,
      registrationId: r.registrationId,
      ticketId: r.ticketId,
      destination: r.destination,
      recipientName: r.recipientName,
      renderedSubject,
      renderedContent,
    };
  });

  // Mark Campaign as PROCESSING
  await updateCampaignStatus(campaignId, "PROCESSING", { total: recipientsData.length });
  const createdRecipients = await createMessageRecipientsBatch(campaignId, recipientsData);

  // 5. Batch Dispatch to Messaging Provider with Configurable Batching & Retry Policy
  let sentCount = 0;
  let failedCount = 0;

  const BATCH_SIZE = parseInt(process.env.CAMPAIGN_BATCH_SIZE || "50", 10);
  const BATCH_DELAY_MS = parseInt(process.env.CAMPAIGN_BATCH_DELAY_MS || "0", 10);

  // Process in chunks of BATCH_SIZE
  for (let i = 0; i < createdRecipients.length; i += BATCH_SIZE) {
    const batch = createdRecipients.slice(i, i + BATCH_SIZE);

    for (const rec of batch) {
      // Idempotency: Skip if recipient was already SENT or DELIVERED (e.g. on partial re-run)
      if (rec.status === "SENT" || rec.status === "DELIVERED" || rec.status === "READ") {
        sentCount++;
        continue;
      }

      try {
        const sendResult = await provider.sendMessage({
          destination: rec.destination,
          channel,
          recipientName: rec.recipientName,
          subject: rec.renderedSubject,
          content: rec.renderedContent,
          campaignId,
          recipientId: rec.id,
        });

        if (sendResult.success) {
          sentCount++;
          await updateRecipientStatus(rec.id, {
            status: "SENT",
            providerMessageId: sendResult.providerMessageId,
            sentAt: new Date(),
          });
        } else {
          failedCount++;
          await updateRecipientStatus(rec.id, {
            status: "FAILED",
            providerMessageId: sendResult.providerMessageId,
            failedAt: new Date(),
            failureReason: sendResult.error || "Provider transmission failure",
          });
        }
      } catch (err: any) {
        failedCount++;
        await updateRecipientStatus(rec.id, {
          status: "FAILED",
          failedAt: new Date(),
          failureReason: err.message || "Unexpected exception during send",
        });
      }
    }

    if (BATCH_DELAY_MS > 0 && i + BATCH_SIZE < createdRecipients.length) {
      await new Promise((resolve) => setTimeout(resolve, BATCH_DELAY_MS));
    }
  }

  // 5. Finalize Campaign Status
  const finalStatus =
    failedCount === 0
      ? "COMPLETED"
      : sentCount === 0
      ? "FAILED"
      : "PARTIAL_FAILURE";

  const updatedCampaign = await updateCampaignStatus(campaignId, finalStatus, {
    total: createdRecipients.length,
    sent: sentCount,
    failed: failedCount,
  });

  logAudit({
    organizationId: session.organizationId,
    userId: session.userId,
    eventId: id,
    action: "CAMPAIGN_DISPATCHED",
    entityType: "MESSAGE_CAMPAIGN",
    entityId: campaignId,
    metadata: {
      channel,
      status: finalStatus,
      total: createdRecipients.length,
      sentCount,
      failedCount,
    },
  });

    return NextResponse.json(
      createSuccessResponse({
        campaign: updatedCampaign,
        summary: { total: createdRecipients.length, sent: sentCount, failed: failedCount, status: finalStatus },
      })
    );
  } catch (err: any) {
    if (err.message?.includes("MESSAGING_PROVIDER_NOT_CONFIGURED") || err.message?.includes("NOT_CONFIGURED")) {
      return NextResponse.json(
        createErrorResponse("INTERNAL_SERVER_ERROR", err.message),
        { status: 503 }
      );
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to dispatch campaign"),
      { status: 500 }
    );
  }
}
