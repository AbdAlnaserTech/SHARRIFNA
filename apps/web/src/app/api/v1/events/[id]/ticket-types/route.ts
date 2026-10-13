import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, getTicketTypesByEvent, createTicketType } from "@sharrifna/database";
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

  const ticketTypes = await getTicketTypesByEvent(id, false);
  return NextResponse.json(createSuccessResponse(ticketTypes));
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
      event.organizationId,
      "ORGANIZER"
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  try {
    const body = await request.json();
    if (!body.name || body.name.trim().length === 0) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Ticket name is required"), { status: 400 });
    }
    if (typeof body.capacity !== "number" || body.capacity < 1) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Capacity must be at least 1"), { status: 400 });
    }

    const ticketType = await createTicketType({
      eventId: id,
      name: body.name.trim(),
      description: body.description?.trim(),
      priceMinor: typeof body.priceMinor === "number" ? body.priceMinor : 0,
      currency: body.currency || "SAR",
      capacity: body.capacity,
      saleStartAt: body.saleStartAt ? new Date(body.saleStartAt) : undefined,
      saleEndAt: body.saleEndAt ? new Date(body.saleEndAt) : undefined,
      minPerOrder: body.minPerOrder,
      maxPerOrder: body.maxPerOrder,
      isVisible: body.isVisible !== undefined ? body.isVisible : true,
    });

    return NextResponse.json(createSuccessResponse(ticketType), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create ticket type"),
      { status: 500 }
    );
  }
}
