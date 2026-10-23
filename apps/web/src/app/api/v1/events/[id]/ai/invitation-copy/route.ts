import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, getOrCreateAIWallet, deductAICreditsAtomically } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse, defaultAIGateway, AI_CREDIT_COSTS } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  const session = getSession(token);
  if (!session) return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });

  const event = await getEventById(id);
  if (!event) return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });

  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as any,
      },
      event.organizationId
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  // Enforce Organization Active Status
  try {
    const { verifyOrganizationActive, getPlatformSetting } = await import("@sharrifna/database");
    await verifyOrganizationActive(event.organizationId);

    // Feature Flag Enforcement: AI_INVITATION_ENABLED
    const aiFlag = await getPlatformSetting("AI_INVITATION_ENABLED", "true");
    if (aiFlag === "false") {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", "FEATURE_FLAG_DISABLED: AI Invitation Studio is temporarily disabled by platform administrators."),
        { status: 403 }
      );
    }
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const tone = body.tone || "FORMAL_ROYAL";
  const language = body.language || "ar";
  const hostName = body.hostName || "";
  const notes = body.notes || "";
  const requestReference = body.requestReference || `req_copy_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  // =========================================================================
  // STRICT ATOMIC SEQUENCE:
  // Preflight check → Call AI provider → Provider succeeds → Validate output → Persist usage → Debit credit atomically
  // In any failure/unconfigured/invalid output state: credits deducted = 0 (no debit-then-refund)
  // =========================================================================

  // 1. Preflight balance check (Read-only check, zero credit debit)
  const wallet = await getOrCreateAIWallet(session.organizationId);
  const requiredCredits = AI_CREDIT_COSTS.INVITATION_COPY || 1;
  if (wallet.balance < requiredCredits) {
    return NextResponse.json(
      createErrorResponse(
        "INSUFFICIENT_AI_CREDITS",
        `INSUFFICIENT_AI_CREDITS: Required ${requiredCredits} credits, available balance is ${wallet.balance}`
      ),
      { status: 402 }
    );
  }

  // 2. Call AI Provider (External / Gateway Execution)
  let aiOutput: any = null;
  try {
    aiOutput = await defaultAIGateway.generateInvitationCopy({
      tone,
      language,
      eventType: event.eventType,
      eventName: event.name,
      hostName,
      notes,
    });
  } catch (err: any) {
    // Provider failure: credits deducted = 0
    return NextResponse.json(
      createErrorResponse("SERVICE_UNAVAILABLE", `AI generation provider unavailable or failed: ${err.message}`),
      { status: 503 }
    );
  }

  // 3. Validate AI Output (Integrity & Schema Safety Gate)
  if (
    !aiOutput ||
    typeof aiOutput.headline !== "string" ||
    typeof aiOutput.body !== "string" ||
    aiOutput.headline.trim().length === 0 ||
    aiOutput.body.trim().length === 0
  ) {
    // Malformed output: credits deducted = 0
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", "AI provider returned malformed or empty output"),
      { status: 502 }
    );
  }

  // 4. Provider Succeeded & Output Validated: Atomically Debit Credit & Persist Ledger
  try {
    const deduction = await deductAICreditsAtomically({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      feature: "INVITATION_COPY_GENERATION",
      creditsRequired: requiredCredits,
      requestReference,
    });

    return NextResponse.json(
      createSuccessResponse({
        ...aiOutput,
        requestReference,
        creditsDeducted: requiredCredits,
        remainingBalance: deduction.remainingBalance,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", `Failed to ledger AI credit deduction: ${err.message}`),
      { status: 500 }
    );
  }
}
