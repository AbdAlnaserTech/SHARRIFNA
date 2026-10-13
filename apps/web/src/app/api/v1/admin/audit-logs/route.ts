import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getAuditLogs } from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  try {
    requirePlatformAdmin(
      {
        user: {
          id: session.userId,
          email: "",
          fullName: "",
          isVerified: true,
          platformRole: (session as any).platformRole,
        },
        platformRole: (session as any).platformRole,
      },
      "SUPPORT"
    );

    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId") || undefined;
    const eventId = searchParams.get("eventId") || undefined;

    const logs = await getAuditLogs({ organizationId, eventId });
    return NextResponse.json(createSuccessResponse(logs));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
