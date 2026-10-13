import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getEventById,
  listCampaignsByEvent,
  createMessageCampaign,
  logAudit,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;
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

  const campaigns = await listCampaignsByEvent(id);
  return NextResponse.json(createSuccessResponse(campaigns));
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;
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

  // RBAC: Only OWNER or ORGANIZER can author/create message campaigns. STAFF is denied.
  if (session.role === "STAFF") {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "Staff role is not authorized to create or trigger message campaigns."),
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

  try {
    const body = await request.json();
    if (!body.title || !body.content || !body.channel || !body.targetAudience) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Missing required fields (title, content, channel, targetAudience)."),
        { status: 400 }
      );
    }

    const campaign = await createMessageCampaign({
      eventId: id,
      templateId: body.templateId || undefined,
      channel: body.channel,
      title: body.title,
      subject: body.subject || undefined,
      content: body.content,
      targetAudience: body.targetAudience,
      targetGroupId: body.targetGroupId || undefined,
      scheduledFor: body.scheduledFor ? new Date(body.scheduledFor) : undefined,
      createdById: session.userId,
    });

    logAudit({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      action: "CAMPAIGN_CREATED",
      entityType: "MESSAGE_CAMPAIGN",
      entityId: campaign.id,
      metadata: { title: campaign.title, channel: campaign.channel, audience: campaign.targetAudience },
    });

    return NextResponse.json(createSuccessResponse(campaign), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create campaign"),
      { status: 500 }
    );
  }
}
