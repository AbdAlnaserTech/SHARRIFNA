import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, commitGuestImport } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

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
      event.organizationId,
      "ORGANIZER"
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  try {
    const body = await request.json();
    const guests = Array.isArray(body.guests)
      ? body.guests
      : Array.isArray(body.rows)
      ? body.rows
      : [];

    if (guests.length === 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "No validated guests provided to commit", [
          { field: "guests", issue: "Must contain at least 1 guest in guests or rows array" },
        ]),
        { status: 400 }
      );
    }

    const result = await commitGuestImport(id, guests);
    return NextResponse.json(createSuccessResponse(result), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to commit guest import"),
      { status: 500 }
    );
  }
}
