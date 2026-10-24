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

  const body = await request.json().catch(() => ({}));
  const currentCopy = body.currentCopy || "";
  const targetTone = body.targetTone || "FORMAL_ROYAL";
  const language = body.language || "ar";
  const requestReference = body.requestReference || `req_rewrite_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  if (!currentCopy.trim()) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Current copy cannot be empty"), { status: 400 });
  }

  // 1. Atomic credit reservation / hold (Budget Authorization)
  const requiredCredits = AI_CREDIT_COSTS.REWRITE_COPY || 1;
  let reservation;
  try {
    reservation = await reserveAICreditsAtomically({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      feature: "INVITATION_COPY_REWRITE",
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

  // Idempotency Gate: Block duplicate provider call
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
        `A rewrite request with reference '${requestReference}' ${statusNote}. Duplicate provider invocation blocked.`
      ),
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
    await releaseAICreditReservation({
      requestReference,
      reason: `AI rewrite provider failed: ${err.message}`,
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
      reason: "Malformed AI output rejected by validator",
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
      actualCredits: requiredCredits,
    });

    return NextResponse.json(
      createSuccessResponse({
        ...aiOutput,
        rewrittenText: rewrittenContent,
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
