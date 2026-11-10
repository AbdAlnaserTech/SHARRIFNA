import { NextRequest, NextResponse } from "next/server";
import { getSession, getEventById, deleteExpenseEntry , formatOperationalErrorResponse } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; expenseId: string }> }
) {
  try {
    const { id: eventId, expenseId } = await params;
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

    await deleteExpenseEntry(expenseId, eventId, session.organizationId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
