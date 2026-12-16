import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getEventById,
  getGuestsByEvent,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import {
  createSuccessResponse,
  createErrorResponse,
  hydrateMessageContent,
  PlaceholderContext,
} from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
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
    const { content, subject } = body;

    if (!content) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Content is required for preview."), {
        status: 400,
      });
    }

    // Pick first guest or generate realistic sample context
    const guests = await getGuestsByEvent(id);
    const sampleGuest = guests[0];
    const hostUrl = process.env.NEXT_PUBLIC_APP_URL || "https://invailix.vercel.app";

    const context: PlaceholderContext = {
      guest_name: sampleGuest ? sampleGuest.name : "سعادة الأستاذ فهد القحطاني",
      event_name: event.name || (event as any).title || "مناسبتكم المميزة",
      event_date: event.startDateTime ? new Date(event.startDateTime).toLocaleDateString("ar-SA") : "15 شوال 1447",
      event_time: event.startDateTime ? new Date(event.startDateTime).toLocaleTimeString("ar-SA") : "08:00 مساءً",
      venue_name: event.venueName || "قصر الرياض للاحتفالات",
      invitation_link: `${hostUrl}/i/${event.slug || event.id}?guest=${sampleGuest?.id || "demo_guest"}`,
      rsvp_link: `${hostUrl}/rsvp/${event.slug || event.id}?guest=${sampleGuest?.id || "demo_guest"}`,
      registration_link: `${hostUrl}/r/REG-SAMPLE-123`,
      ticket_link: `${hostUrl}/tickets/TCK-SAMPLE-456`,
      order_reference: "ORD-998822",
    };

    const renderedContent = hydrateMessageContent(content, context);
    const renderedSubject = subject ? hydrateMessageContent(subject, context) : undefined;

    return NextResponse.json(
      createSuccessResponse({
        previewGuestName: context.guest_name,
        renderedSubject,
        renderedContent,
        usedContext: context,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Preview generation failed"),
      { status: 500 }
    );
  }
}
