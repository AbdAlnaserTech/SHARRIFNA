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
  const tone = body.tone || "FORMAL_ROYAL";
  const language = body.language || "ar";
  const hostName = body.hostName || "";
  const notes = body.notes || "";
  const requestReference = body.requestReference || `req_copy_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  // Security & Financial Safety: Client-supplied forceRetry is strictly ignored/disabled on public generation endpoints.
  // Manual overrides require a separately authorized administrative action.
  const forceRetry = false;

  // =========================================================================
  // CONCURRENCY-SAFE BUDGET AUTHORIZATION ARCHITECTURE:
  // 1. Atomic Credit Reservation / Hold (Budget Authorization before provider call)
  // 2. Call AI Provider
  // 3. Validate Result
  // 4. Settle Actual Charge (Idempotent Settlement)
  // On provider failure / malformed output / timeout: Release Reservation
  // =========================================================================

  // 1. Atomic credit reservation / hold using live governance cost
  const gov = await getAiGovernanceConfig().catch(() => null);
  const requiredCredits = gov?.serviceCosts?.INVITATION_COPY ?? AI_CREDIT_COSTS.INVITATION_COPY ?? 1;
  await syncOrgAiWalletBalance(session.organizationId).catch(() => {});
  let reservation;
  try {
    reservation = await reserveAICreditsAtomically({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      feature: "INVITATION_COPY_GENERATION",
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

  // Idempotency Gate: If reservation already exists for this operation or reference,
  // do NOT invoke the paid AI provider again. Return explicit duplicate conflict response.
  if (reservation.alreadyReserved) {
    let message = "";
    if (reservation.existingStatus === "SETTLED" || reservation.blockedReason === "ALREADY_COMPLETED") {
      message = `A generation for logical operation '${operationId}' has already completed and settled. Duplicate provider invocation blocked.`;
    } else if (reservation.existingStatus === "AMBIGUOUS_TIMEOUT" || reservation.blockedReason === "UNKNOWN_OUTCOME_BLOCKED") {
      message = `A previous attempt for logical operation '${operationId}' encountered an ambiguous provider timeout with unknown outcome. Automatic re-invocation is blocked to prevent duplicate billing.`;
    } else if (reservation.existingStatus === "RESERVED" || reservation.blockedReason === "IN_FLIGHT") {
      message = `A generation for logical operation '${operationId}' is currently in-flight. Duplicate provider invocation blocked.`;
    } else {
      message = `A generation request with reference '${requestReference}' was released following a failure or timeout. Duplicate provider invocation blocked.`;
    }

    return NextResponse.json(
      createErrorResponse("CONFLICT", message),
      { status: 409 }
    );
  }

  // 2. Call AI Provider (guaranteed backed by fresh reservation)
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
    const isTimeout =
      err.message?.includes("TIMEOUT") ||
      err.message?.includes("timed out") ||
      err.name === "AbortError" ||
      err.message?.includes("ETIMEDOUT") ||
      err.message?.includes("ECONNRESET");

    // On provider failure: safely release reservation so customer is not charged.
    // Explicitly track unknown outcome state for ambiguous timeouts to block unguarded retries.
    await releaseAICreditReservation({
      requestReference,
      operationId,
      reason: `AI provider execution failed: ${err.message}`,
      outcomeStatus: isTimeout ? "AMBIGUOUS_TIMEOUT" : "RELEASED",
      isAmbiguousTimeout: isTimeout,
      estimatedProviderCostMinor: isTimeout ? 50 : undefined,
    });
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
    // On malformed output: release reservation safely
    await releaseAICreditReservation({
      requestReference,
      operationId,
      reason: "Malformed AI output rejected by schema validator",
      outcomeStatus: "FAILED",
    });
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", "AI provider returned malformed or empty output"),
      { status: 502 }
    );
  }

  // 4. Settle Actual Charge (Idempotent Settlement)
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
        operationId,
        requestReference,
        creditsDeducted: settlement.actualCredits,
        remainingBalance: settlement.remainingBalance,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", `Failed to settle AI credit reservation: ${err.message}`),
      { status: 500 }
    );
  }
}
