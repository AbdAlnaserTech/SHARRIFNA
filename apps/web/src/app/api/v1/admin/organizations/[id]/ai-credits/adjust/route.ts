import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, adjustAICredits } from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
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

  try {
    // ADMIN or SUPER_ADMIN required to execute manual balance adjustments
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
    if (typeof body.amount !== "number" || body.amount === 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Non-zero integer amount is required"),
        { status: 400 }
      );
    }
    if (!body.reason || body.reason.trim().length === 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Reason is mandatory for manual credit adjustments"),
        { status: 400 }
      );
    }

    const adjustment = await adjustAICredits({
      organizationId: id,
      adminUserId: session.userId,
      amount: Math.round(body.amount),
      reason: body.reason.trim(),
      reference: body.reference?.trim() || undefined,
    });

    return NextResponse.json(createSuccessResponse(adjustment));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    if (err.message?.includes("INSUFFICIENT_CREDITS")) {
      return NextResponse.json(createErrorResponse("CONFLICT", err.message), { status: 409 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
