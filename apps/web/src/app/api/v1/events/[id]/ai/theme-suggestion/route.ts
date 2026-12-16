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
  const vibe = body.vibe || "";
  const requestReference = body.requestReference || `req_theme_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const operationId = (typeof body.operationId === "string" && body.operationId.trim()) || requestReference;

  const gov = await getAiGovernanceConfig().catch(() => null);
  const requiredCredits = gov?.serviceCosts?.THEME_SUGGESTION ?? AI_CREDIT_COSTS.THEME_SUGGESTION ?? 1;
  await syncOrgAiWalletBalance(session.organizationId).catch(() => {});

  try {
    const reservation = await reserveAICreditsAtomically({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      feature: "THEME_SUGGESTION",
      creditsToReserve: requiredCredits,
      requestReference,
      operationId,
    });
    if (reservation.alreadyReserved) {
      return NextResponse.json(createErrorResponse("CONFLICT", "Duplicate theme suggestion request blocked"), { status: 409 });
    }
  } catch (err: any) {
    if (err.message?.includes("INSUFFICIENT_AI_CREDITS")) {
      return NextResponse.json(createErrorResponse("INSUFFICIENT_AI_CREDITS", err.message), { status: 402 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }

  try {
    const aiOutput = await defaultAIGateway.generateThemeSuggestion({
      eventType: event.eventType,
      vibe,
    });
    const settlement = await settleAICreditsAtomically({
      requestReference,
      operationId,
      actualCredits: requiredCredits,
      providerCostMinor: 0,
    });
    await syncOrgAiWalletBalance(session.organizationId, settlement.remainingBalance).catch(() => {});

    return NextResponse.json(createSuccessResponse({
      ...aiOutput,
      creditsDeducted: settlement.actualCredits,
      remainingBalance: settlement.remainingBalance,
      requestReference,
    }));
  } catch (err: any) {
    await releaseAICreditReservation({
      requestReference,
      operationId,
      reason: `Theme suggestion failed in gateway — 0 credits charged: ${err?.message || "unknown"}`,
      outcomeStatus: "FAILED",
    });
    return NextResponse.json(createErrorResponse("SERVICE_UNAVAILABLE", "AI theme suggestion failed — 0 credits deducted"), { status: 503 });
  }
}
