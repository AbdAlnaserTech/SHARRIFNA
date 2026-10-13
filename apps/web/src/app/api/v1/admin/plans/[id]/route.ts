import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getPlanById, updatePlan } from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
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

    const plan = await getPlanById(id);
    if (!plan) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Plan not found"), { status: 404 });
    }
    return NextResponse.json(createSuccessResponse(plan));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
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
    const updated = await updatePlan(id, {
      name: body.name?.trim(),
      description: body.description?.trim(),
      audienceType: body.audienceType,
      billingModel: body.billingModel,
      priceMinor: typeof body.priceMinor === "number" ? body.priceMinor : undefined,
      currency: body.currency,
      isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      isPublic: typeof body.isPublic === "boolean" ? body.isPublic : undefined,
      sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : undefined,
    });

    return NextResponse.json(createSuccessResponse(updated));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
