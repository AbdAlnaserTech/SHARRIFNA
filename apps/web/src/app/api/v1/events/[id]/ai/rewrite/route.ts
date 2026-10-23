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

  const body = await request.json().catch(() => ({}));
  const currentCopy = body.currentCopy || "";
  const targetTone = body.targetTone || "FORMAL_ROYAL";
  const language = body.language || "ar";
  const requestReference = body.requestReference || `req_rewrite_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  if (!currentCopy.trim()) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Current copy cannot be empty"), { status: 400 });
  }

  // 1. Preflight balance check (Read-only, zero debit on failure)
  const wallet = await getOrCreateAIWallet(session.organizationId);
  const requiredCredits = AI_CREDIT_COSTS.REWRITE_COPY || 1;
  if (wallet.balance < requiredCredits) {
    return NextResponse.json(
      createErrorResponse(
        "INSUFFICIENT_AI_CREDITS",
        `INSUFFICIENT_AI_CREDITS: Required ${requiredCredits} credits, available balance is ${wallet.balance}`
      ),
      { status: 402 }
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
    return NextResponse.json(
      createErrorResponse("SERVICE_UNAVAILABLE", `AI rewrite provider unavailable or failed: ${err.message}`),
      { status: 503 }
    );
  }

  // 3. Validate AI output
  if (!aiOutput || typeof aiOutput.rewrittenText !== "string" || aiOutput.rewrittenText.trim().length === 0) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", "AI provider returned malformed or empty rewritten copy"),
      { status: 502 }
    );
  }

  // 4. Atomically persist usage and debit credit
  try {
    const deduction = await deductAICreditsAtomically({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      feature: "INVITATION_COPY_REWRITE",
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
