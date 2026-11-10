import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getEventCommandCenterData, getSession, getEventById } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Missing event ID"), { status: 400 });
    }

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

    if (session.role === "STAFF") {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", "Staff role is restricted to gate scanning operations only."),
        { status: 403 }
      );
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
    } catch (authErr: any) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", authErr.message), { status: 403 });
    }

    const commandCenterData = await getEventCommandCenterData(id);
    if (!commandCenterData) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
    }

    return NextResponse.json(createSuccessResponse(commandCenterData));
  } catch (err: any) {
    console.error("Failed to fetch event command center data", err);
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to compile command center telemetry"), { status: 500 });
  }
}
