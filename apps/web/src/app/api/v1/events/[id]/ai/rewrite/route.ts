import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getEventById,
  reserveAICreditsAtomically,
  settleAICreditsAtomically,
  releaseAICreditReservation,
  getAiGovernanceConfig,
  syncOrgAiWalletBalance,
} from "@sharrifna/database";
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

  const body = await request.json().catch(() => ({}));
  const rawOperationId = body.operationId;
  if (!rawOperationId || typeof rawOperationId !== "string" || rawOperationId.trim().length === 0) {
    return NextResponse.json(
      createErrorResponse(
        "VALIDATION_ERROR",
        "MISSING_OPERATION_ID: 'operationId' is mandatory for logical idempotency tracking and duplicate prevention."
      ),
      { status: 400 }
    );
  }
  const operationId = rawOperationId.trim();
  const currentCopy = body.currentCopy || "";
  const targetTone = body.targetTone || "FORMAL_ROYAL";
  const language = body.language || "ar";
  const requestReference = body.requestReference || `req_rewrite_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  // Security & Financial Safety: Client-supplied forceRetry is strictly ignored/disabled on public generation endpoints.
  // Manual overrides require a separately authorized administrative action.
  const forceRetry = false;

  if (!currentCopy.trim()) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Current copy cannot be empty"), { status: 400 });
  }

  // 1. Atomic credit reservation / hold (Budget Authorization using live governance)
  const gov = await getAiGovernanceConfig().catch(() => null);
  const requiredCredits = gov?.serviceCosts?.REWRITE_COPY ?? AI_CREDIT_COSTS.REWRITE_COPY ?? 1;
  await syncOrgAiWalletBalance(session.organizationId).catch(() => {});
  let reservation;
  try {
    reservation = await reserveAICreditsAtomically({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      feature: "INVITATION_COPY_REWRITE",
      creditsToReserve: requiredCredits,
      requestReference,
      operationId,
      forceRetry,
    });
  } catch (err: any) {
    if (err.message?.includes("INSUFFICIENT_AI_CREDITS")) {
      return NextResponse.json(
        createErrorResponse("INSUFFICIENT_AI_CREDITS", err.message),
        { status: 402 }
      );
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message),
      { status: 500 }
    );
  }

  // Idempotency Gate: Block duplicate provider call
  if (reservation.alreadyReserved) {
    let message = "";
    if (reservation.existingStatus === "SETTLED" || reservation.blockedReason === "ALREADY_COMPLETED") {
      message = `A rewrite for logical operation '${operationId}' has already completed and settled. Duplicate provider invocation blocked.`;
    } else if (reservation.existingStatus === "AMBIGUOUS_TIMEOUT" || reservation.blockedReason === "UNKNOWN_OUTCOME_BLOCKED") {
      message = `A previous attempt for logical operation '${operationId}' encountered an ambiguous provider timeout with unknown outcome. Automatic re-invocation is blocked to prevent duplicate billing.`;
    } else if (reservation.existingStatus === "RESERVED" || reservation.blockedReason === "IN_FLIGHT") {
      message = `A rewrite for logical operation '${operationId}' is currently in-flight. Duplicate provider invocation blocked.`;
    } else {
      message = `A rewrite request with reference '${requestReference}' was released following a failure or timeout. Duplicate provider invocation blocked.`;
    }

    return NextResponse.json(
      createErrorResponse("CONFLICT", message),
      { status: 409 }
    );
  }

  // 2. Call AI provider
  let aiOutput: any = null;
  try {
    aiOutput = await defaultAIGateway.rewriteInvitationCopy({
      currentCopy,
      targetTone,
      language,
    });
  } catch (err: any) {
    const isTimeout =
      err.message?.includes("TIMEOUT") ||
      err.message?.includes("timed out") ||
      err.name === "AbortError" ||
      err.message?.includes("ETIMEDOUT") ||
      err.message?.includes("ECONNRESET");

    await releaseAICreditReservation({
      requestReference,
      operationId,
      reason: `AI rewrite provider failed: ${err.message}`,
      outcomeStatus: isTimeout ? "AMBIGUOUS_TIMEOUT" : "RELEASED",
      isAmbiguousTimeout: isTimeout,
      estimatedProviderCostMinor: isTimeout ? 50 : undefined,
    });
    return NextResponse.json(
      createErrorResponse("SERVICE_UNAVAILABLE", `AI rewrite provider unavailable or failed: ${err.message}`),
      { status: 503 }
    );
  }

  // 3. Validate AI output
  const rewrittenContent = aiOutput?.rewrittenText || aiOutput?.body;
  if (!aiOutput || typeof rewrittenContent !== "string" || rewrittenContent.trim().length === 0) {
    await releaseAICreditReservation({
      requestReference,
      operationId,
      reason: "Malformed AI output rejected by validator",
      outcomeStatus: "FAILED",
    });
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", "AI provider returned malformed or empty rewritten copy"),
      { status: 502 }
    );
  }

  // 4. Settle actual charge
  try {
    const settlement = await settleAICreditsAtomically({
      requestReference,
      operationId,
      actualCredits: requiredCredits,
      providerCostMinor: aiOutput.providerCostMinor || 1,
    });
    await syncOrgAiWalletBalance(session.organizationId, settlement.remainingBalance).catch(() => {});

    return NextResponse.json(
      createSuccessResponse({
        ...aiOutput,
        rewrittenText: rewrittenContent,
        operationId,
        requestReference,
        creditsDeducted: settlement.actualCredits,
        remainingBalance: settlement.remainingBalance,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", `Failed to settle credit reservation: ${err.message}`),
      { status: 500 }
    );
  }
}
