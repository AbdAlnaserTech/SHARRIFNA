import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getEventExportData, getSession } from "@sharrifna/database";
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

    // RBAC: STAFF role is restricted from exporting attendee lists, orders, and financial datasets
    const cookieStore = await cookies();
    let token = cookieStore.get("sharrifna_session")?.value;
    if (!token) {
      const authHeader = request.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7).trim();
      }
    }

    if (token) {
      const session = getSession(token);
      if (session && session.role === "STAFF") {
        return NextResponse.json(
          createErrorResponse("FORBIDDEN", "Staff role is not authorized to export event datasets."),
          { status: 403 }
        );
      }
    }

    const { filename, csvContent } = await getEventExportData(id, type);

    return new Response(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err: any) {
    if (err.message && err.message.startsWith("EXPORT_TOO_LARGE")) {
      return NextResponse.json(createErrorResponse("EXPORT_TOO_LARGE", err.message), { status: 413 });
    }
    console.error("Export generation failed", err);
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to generate CSV export"), { status: 500 });
  }
}
