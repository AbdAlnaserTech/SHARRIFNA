import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, deductAICreditsAtomically, refundAICredits } from "@sharrifna/database";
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

  try {
    await deductAICreditsAtomically({
      organizationId: session.organizationId,
      userId: session.userId,
      eventId: id,
      feature: "THEME_SUGGESTION",
      creditsRequired: AI_CREDIT_COSTS.THEME_SUGGESTION,
      requestReference,
    });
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

    return NextResponse.json(createSuccessResponse({
      ...aiOutput,
      requestReference,
    }));
  } catch (err: any) {
    await refundAICredits(requestReference, "Theme suggestion failed in gateway");
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", "AI theme suggestion failed, credits refunded"), { status: 500 });
  }
}
