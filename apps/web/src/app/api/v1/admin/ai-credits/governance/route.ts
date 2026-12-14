import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getAdminAiProfitabilityReport,
  updateAiGovernanceConfig,
} from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import {
  AI_PROVIDER_COST_BENCHMARKS,
  DEFAULT_AI_SERVICE_SPECS,
  ZERO_COST_MANUAL_OPERATIONS,
  UpdateAiGovernanceSchema,
  createErrorResponse,
  createSuccessResponse,
} from "@sharrifna/shared";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), {
      status: 401,
    });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), {
      status: 401,
    });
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

    const report = await getAdminAiProfitabilityReport();
    return NextResponse.json(
      createSuccessResponse({
        ...report,
        benchmarks: AI_PROVIDER_COST_BENCHMARKS,
        serviceSpecs: DEFAULT_AI_SERVICE_SPECS,
        zeroCostOperations: ZERO_COST_MANUAL_OPERATIONS,
      })
    );
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "Failed to load AI governance report"),
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), {
      status: 401,
    });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), {
      status: 401,
    });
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

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid JSON payload"),
        { status: 400 }
      );
    }

    const parsed = UpdateAiGovernanceSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        createErrorResponse(
          "VALIDATION_ERROR",
          "Invalid AI governance configuration",
          parsed.error.issues.map((issue) => ({
            field: issue.path.join("."),
            issue: issue.message,
          }))
        ),
        { status: 400 }
      );
    }

    const updatedConfig = await updateAiGovernanceConfig({
      serviceCosts: parsed.data.serviceCosts,
      planMonthlyCredits: parsed.data.planMonthlyCredits,
      topUpPacks: parsed.data.topUpPacks,
      lowCreditThresholdPct: parsed.data.lowCreditThresholdPct,
      adminUserId: session.userId,
    });

    const report = await getAdminAiProfitabilityReport();
    return NextResponse.json(
      createSuccessResponse({
        governance: updatedConfig,
        report,
      })
    );
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "Failed to save AI governance config"),
      { status: 500 }
    );
  }
}
