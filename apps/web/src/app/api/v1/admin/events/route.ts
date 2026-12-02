import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getAdminAllEvents } from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET(request: Request) {
  let token: string | undefined;
  try {
    const cookieStore = await cookies();
    token = cookieStore.get("sharrifna_session")?.value;
  } catch {
    // Fallback cleanly outside Next.js async request context (e.g. unit tests)
  }
  if (!token) {
    const rawCookie = request.headers.get("cookie") || "";
    const m = rawCookie.match(/(?:^|;\s*)sharrifna_session=([^;]+)/);
    if (m?.[1]) token = decodeURIComponent(m[1]);
  }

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
      "ANALYST"
    );

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "100", 10);
    const events = await getAdminAllEvents(limit);

    return NextResponse.json(createSuccessResponse({ events, total: events.length }));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
