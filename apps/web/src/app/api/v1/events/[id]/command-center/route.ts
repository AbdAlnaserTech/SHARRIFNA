import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getEventCommandCenterData, getSession } from "@sharrifna/database";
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

    // RBAC: STAFF role is strictly restricted to gate scanning and denied command center financials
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
          createErrorResponse("FORBIDDEN", "Staff role is restricted to gate scanning operations only."),
          { status: 403 }
        );
      }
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
