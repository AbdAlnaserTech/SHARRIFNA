import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSavedSegments, createSavedSegment, getSession, getEventById } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    const cookieStore = await cookies();
    let token = cookieStore.get("sharrifna_session")?.value;
    if (!token) {
      const authHeader = request.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7).trim();
      }
    }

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
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message || "Forbidden"), { status: 403 });
    }

    const segments = await getSavedSegments(id);
    return NextResponse.json(createSuccessResponse(segments));
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to fetch segments"), { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    const cookieStore = await cookies();
    let token = cookieStore.get("sharrifna_session")?.value;
    if (!token) {
      const authHeader = request.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7).trim();
      }
    }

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
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message || "Forbidden"), { status: 403 });
    }

    const body = await request.json();
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Segment name is required"), { status: 400 });
    }

    const segment = await createSavedSegment({
      eventId: id,
      name: body.name.trim(),
      description: body.description,
      filters: body.filters || {},
    });

    return NextResponse.json(createSuccessResponse(segment), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to create segment"), { status: 500 });
  }
}
