import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, getInvitationByEvent, upsertInvitationDraft } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  const session = getSession(token);
  if (!session) return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });

  const event = await getEventById(id);
  if (!event) return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });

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

  const invitation = await getInvitationByEvent(id);
  return NextResponse.json(createSuccessResponse(invitation));
}

export async function POST(request: Request, { params }: RouteParams) {
  return handleSave(request, await params);
}

export async function PUT(request: Request, { params }: RouteParams) {
  return handleSave(request, await params);
}

export async function PATCH(request: Request, { params }: RouteParams) {
  return handleSave(request, await params);
}

async function handleSave(request: Request, { id }: { id: string }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  const session = getSession(token);
  if (!session) return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });

  const event = await getEventById(id);
  if (!event) return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });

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

    // Entitlement Check: PREMIUM_TEMPLATES
    if (body.templateId) {
      const { getInvitationTemplateById, checkEntitlement } = await import("@sharrifna/database");
      const template = await getInvitationTemplateById(body.templateId);
      if (template && template.isPremium) {
        const allowed = await checkEntitlement(event.organizationId, "PREMIUM_TEMPLATES");
        if (!allowed) {
          return NextResponse.json(
            createErrorResponse(
              "FORBIDDEN",
              "ENTITLEMENT_FORBIDDEN: Premium invitation templates are not included in your current plan. Please upgrade your plan."
            ),
            { status: 403 }
          );
        }
      }
    }

    const draft = await upsertInvitationDraft({
      eventId: id,
      templateId: body.templateId,
      headline: body.headline,
      subheadline: body.subheadline,
      body: body.body,
      layoutConfig: body.layoutConfig,
      styleConfig: body.styleConfig,
      sectionConfig: body.sectionConfig,
    });
    return NextResponse.json(createSuccessResponse(draft));
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to save invitation draft"), { status: 500 });
  }
}
