import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, getGuestsByEvent, parseAndValidateGuestRows } from "@sharrifna/database";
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
    const existingGuests = await getGuestsByEvent(id);

    // Support both XLSX base64 file buffer and raw JSON rows
    if (body.fileBase64) {
      const buffer = Buffer.from(body.fileBase64, "base64");
      const { parseXlsxWorkbookBuffer } = await import("@sharrifna/database");
      const preview = parseXlsxWorkbookBuffer(buffer, existingGuests);
      return NextResponse.json(createSuccessResponse(preview));
    }

    let rows = Array.isArray(body.rows) ? body.rows : [];

    if (body.csvContent && typeof body.csvContent === "string") {
      const lines = body.csvContent.split(/\r?\n/).filter((l: string) => l.trim().length > 0);
      if (lines.length > 1) {
        const header = lines[0].split(",").map((h: string) => h.trim());
        rows = lines.slice(1).map((line: string) => {
          const cols = line.split(",").map((c: string) => c.trim());
          const rowObj: Record<string, string> = {};
          header.forEach((h: string, idx: number) => {
            rowObj[h] = cols[idx] || "";
          });
          return rowObj;
        });
      }
    }

    if (rows.length === 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "No rows or XLSX file provided for import preview", [
          { field: "rows", issue: "Must contain at least 1 row, fileBase64, or csvContent" },
        ]),
        { status: 400 }
      );
    }

    const preview = parseAndValidateGuestRows(rows, existingGuests);

    return NextResponse.json(createSuccessResponse(preview));
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to process import preview"),
      { status: 500 }
    );
  }
}
