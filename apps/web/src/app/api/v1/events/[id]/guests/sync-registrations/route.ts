import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, syncRegistrationsToGuests } from "@sharrifna/database";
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
    // Require minimum role of ORGANIZER (prevents STAFF from bulk guest operations)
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

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    // Body is optional
  }

  try {
    const result = await syncRegistrationsToGuests(id, {
      organizationId: session.organizationId,
      defaultCompanions: body.defaultCompanions !== undefined ? Number(body.defaultCompanions) : undefined,
      accessType: body.accessType,
    });

    return NextResponse.json(createSuccessResponse(result), { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to sync registrations to guests"),
      { status: 500 }
    );
  }
}
