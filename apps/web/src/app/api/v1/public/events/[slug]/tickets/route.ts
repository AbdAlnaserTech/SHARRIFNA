import { NextResponse } from "next/server";
import { prisma, getTicketTypesByEvent } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { slug } = await params;

  let event: any = null;
  try {
    event = await prisma.event.findUnique({
      where: { slug: slug.toLowerCase() },
    });
  } catch {
    const { getEventsByOrganization } = await import("@sharrifna/database");
    const all = await getEventsByOrganization("any");
    event = all.find((e: any) => e.slug === slug.toLowerCase()) || null;
  }

  if (!event || event.status !== "PUBLISHED") {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Event is not publicly accessible or does not exist"),
      { status: 404 }
    );
  }

  const tickets = await getTicketTypesByEvent(event.id, true);
  return NextResponse.json(createSuccessResponse(tickets));
}
