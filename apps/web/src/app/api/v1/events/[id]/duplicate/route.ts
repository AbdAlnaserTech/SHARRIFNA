import { NextResponse } from "next/server";
import { duplicateEventDraft, validateActiveSession } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Missing event ID"), { status: 400 });
    }

    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    const sessionRes = await validateActiveSession(token);
    const userId = sessionRes.session?.userId || "usr_organizer_default";

    const body = await request.json().catch(() => ({}));
    const newName = typeof body.name === "string" ? body.name.trim() : undefined;

    const duplicatedEvent = await duplicateEventDraft(id, {
      newName,
      createdById: userId,
    });

    return NextResponse.json(createSuccessResponse(duplicatedEvent), { status: 201 });
  } catch (err: any) {
    console.error("Failed to duplicate event", err);
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", err.message || "Failed to duplicate event"), { status: 500 });
  }
}
