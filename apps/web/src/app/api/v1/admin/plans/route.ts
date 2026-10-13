import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getPlans, createPlan } from "@sharrifna/database";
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
      "ANALYST"
    );

    const { searchParams } = new URL(request.url);
    const audienceType = (searchParams.get("audienceType") as any) || undefined;
    const isActive = searchParams.get("isActive") !== null ? searchParams.get("isActive") === "true" : undefined;

    const plans = await getPlans({ audienceType, isActive });
    return NextResponse.json(createSuccessResponse(plans));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}

export async function POST(request: Request) {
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
    if (!body.code || !body.name) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Plan code and name are required"), {
        status: 400,
      });
    }

    const plan = await createPlan({
      code: body.code.toUpperCase().trim(),
      name: body.name.trim(),
      description: body.description?.trim(),
      audienceType: body.audienceType,
      billingModel: body.billingModel,
      priceMinor: typeof body.priceMinor === "number" ? body.priceMinor : null,
      currency: body.currency || "SAR",
      isActive: body.isActive !== undefined ? body.isActive : true,
      isPublic: body.isPublic !== undefined ? body.isPublic : true,
      sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : 0,
      entitlements: body.entitlements,
    });

    return NextResponse.json(createSuccessResponse(plan), { status: 201 });
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    if (err.message?.includes("PLAN_CODE_EXISTS")) {
      return NextResponse.json(createErrorResponse("CONFLICT", err.message), { status: 409 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
