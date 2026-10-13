import { NextResponse } from "next/server";
import { getEventById, getInvitationByEvent } from "@sharrifna/database";
import { prisma } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { slug } = await params;

  if (!slug) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Event slug is required"), { status: 400 });
  }

  // Find published event by slug
  let event: any = null;
  try {
    event = await prisma.event.findUnique({
      where: { slug: slug.toLowerCase() },
      include: {
        brand: true,
        schedules: { where: { isVisible: true }, orderBy: { sortOrder: "asc" } },
        organization: { select: { id: true, name: true, logoUrl: true } },
      },
    });
  } catch {
    // Memory fallback if db is offline in dev
    const { getEventsByOrganization } = await import("@sharrifna/database");
    // Find in memory store
    const all = await getEventsByOrganization("any");
    event = all.find((e: any) => e.slug === slug.toLowerCase()) || null;
  }

  // Security Gate: Draft and Archived events must NOT be publicly accessible
  if (!event || event.status !== "PUBLISHED") {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Event is not publicly accessible or does not exist"),
      { status: 404 }
    );
  }

  // Public safe payload
  const invitation = await getInvitationByEvent(event.id);

  const publicSafeEvent = {
    id: event.id,
    name: event.name,
    slug: event.slug,
    eventType: event.eventType,
    accessModel: event.accessModel,
    shortDescription: event.shortDescription,
    description: event.description,
    startDateTime: event.startDateTime,
    endDateTime: event.endDateTime,
    timezone: event.timezone,
    venueName: event.venueName,
    address: event.address,
    coverImage: event.coverImage,
    registrationEnabled: event.registrationEnabled,
    registrationCapacity: event.registrationCapacity,
    registrationOpenAt: event.registrationOpenAt,
    registrationCloseAt: event.registrationCloseAt,
    ticketingEnabled: event.ticketingEnabled,
    brand: event.brand,
    schedules: event.schedules,
    organization: event.organization,
    invitation: invitation && invitation.status === "PUBLISHED" ? invitation : null,
  };

  return NextResponse.json(createSuccessResponse(publicSafeEvent));
}
