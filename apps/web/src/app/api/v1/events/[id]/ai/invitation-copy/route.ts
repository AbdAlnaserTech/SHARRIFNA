import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getEventById,
  reserveAICreditsAtomically,
  settleAICreditsAtomically,
  releaseAICreditReservation,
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
  const tone = body.tone || "FORMAL_ROYAL";
  const language = body.language || "ar";
  const hostName = body.hostName || "";
  const notes = body.notes || "";
  const requestReference = body.requestReference || `req_copy_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  // =========================================================================
  // CONCURRENCY-SAFE BUDGET AUTHORIZATION ARCHITECTURE:
  // 1. Atomic Credit Reservation / Hold (Budget Authorization before provider call)
  // 2. Call AI Provider
  // 3. Validate Result
  // 4. Settle Actual Charge (Idempotent Settlement)
  // On provider failure / malformed output / timeout: Release Reservation
  // =========================================================================

  // 1. Atomic credit reservation / hold
  const requiredCredits = AI_CREDIT_COSTS.INVITATION_COPY || 1;
  let reservation;
  try {
    reservation = await reserveAICreditsAtomically({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      feature: "INVITATION_COPY_GENERATION",
      creditsToReserve: requiredCredits,
      requestReference,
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

  // Idempotency Gate: If reservation already exists for this requestReference,
  // do NOT invoke the paid AI provider again. Return explicit duplicate conflict response.
  if (reservation.alreadyReserved) {
    const statusNote =
      reservation.existingStatus === "SETTLED"
        ? "has already completed and settled"
        : reservation.existingStatus === "RELEASED"
        ? "was released following a failure or timeout"
        : "is currently in-flight";

    return NextResponse.json(
      createErrorResponse(
        "CONFLICT",
        `A generation request with reference '${requestReference}' ${statusNote}. Duplicate provider invocation blocked.`
      ),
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
    // On provider failure: safely release reservation so customer is not charged
    await releaseAICreditReservation({
      requestReference,
      reason: `AI provider execution failed: ${err.message}`,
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
      reason: "Malformed AI output rejected by schema validator",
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
      actualCredits: requiredCredits,
    });

    return NextResponse.json(
      createSuccessResponse({
        ...aiOutput,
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
