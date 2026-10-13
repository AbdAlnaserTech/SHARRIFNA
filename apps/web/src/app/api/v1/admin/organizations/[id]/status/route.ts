import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, setOrganizationStatus } from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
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

  try {
    // ADMIN or SUPER_ADMIN required to change org lifecycle status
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
      "ADMIN"
    );

    const body = await request.json();
    if (!body.status || !["ACTIVE", "SUSPENDED", "CLOSED"].includes(body.status)) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Valid status (ACTIVE, SUSPENDED, CLOSED) is required"),
        { status: 400 }
      );
    }
    if (!body.reason || body.reason.trim().length === 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "A reason must be provided for status changes"),
        { status: 400 }
      );
    }

    const org = await setOrganizationStatus({
      organizationId: id,
      status: body.status,
      adminUserId: session.userId,
      reason: body.reason.trim(),
    });

    return NextResponse.json(createSuccessResponse(org));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
