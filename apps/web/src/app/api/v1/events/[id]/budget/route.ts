import { NextRequest, NextResponse } from "next/server";
import { getSession, getEventById, getEventBudgetSummary, createBudgetPlanItem , formatOperationalErrorResponse } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createBudgetPlanSchema } from "@sharrifna/shared";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;
    const sessionToken = request.cookies.get("sharrifna_session")?.value;
    if (!sessionToken) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const session = getSession(sessionToken);
    if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const event = await getEventById(eventId);
    if (!event) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    try {
      requireEventAccess(
        { user: { id: session.userId, email: "", fullName: "", isVerified: true }, organizationId: session.organizationId, role: session.role as any },
        event.organizationId,
        "ORGANIZER"
      );
    } catch (authErr: any) {
      return NextResponse.json({ error: "FORBIDDEN", message: authErr.message }, { status: 403 });
    }

    const budgetData = await getEventBudgetSummary(eventId, session.organizationId);
    return NextResponse.json({ success: true, data: budgetData });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;
    const sessionToken = request.cookies.get("sharrifna_session")?.value;
    if (!sessionToken) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const session = getSession(sessionToken);
    if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const event = await getEventById(eventId);
    if (!event) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    try {
      requireEventAccess(
        { user: { id: session.userId, email: "", fullName: "", isVerified: true }, organizationId: session.organizationId, role: session.role as any },
        event.organizationId,
        "ORGANIZER"
      );
    } catch (authErr: any) {
      return NextResponse.json({ error: "FORBIDDEN", message: authErr.message }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = createBudgetPlanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const planItem = await createBudgetPlanItem({
      ...parsed.data,
      eventId,
      organizationId: session.organizationId,
    });

    return NextResponse.json({ success: true, data: planItem }, { status: 201 });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
