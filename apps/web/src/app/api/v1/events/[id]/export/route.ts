import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getEventExportData, getSession, getEventById } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const type = (url.searchParams.get("type") || "GUESTS_RSVP") as
      | "GUESTS_RSVP"
      | "ATTENDANCE"
      | "ORDERS_TICKETS"
      | "GATES_CHECKIN";

    const validTypes = ["GUESTS_RSVP", "ATTENDANCE", "ORDERS_TICKETS", "GATES_CHECKIN"];
    if (!validTypes.includes(type)) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Invalid export type"), { status: 400 });
    }

    // 1. Mandatory Session Authentication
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

    // 2. Validate Event
    const event = await getEventById(id);
    if (!event) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
    }

    // 3. RBAC: Must have ORGANIZER or higher; STAFF cannot export sensitive data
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
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", "You are not authorized to export event datasets."),
        { status: 403 }
      );
    }

    const { filename, csvContent } = await getEventExportData(id, type);

    return new Response(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (err: any) {
    console.error("Export generation failed", err);
    return NextResponse.json(
      createErrorResponse("INTERNAL_ERROR", "Failed to generate export file"),
      { status: 500 }
    );
  }
}
