import { NextRequest, NextResponse } from "next/server";
import { getSession, searchEventAttendees, getEventById } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;
    const sessionToken = request.cookies.get("sharrifna_session")?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }
    const session = getSession(sessionToken);

    if (!session) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const event = await getEventById(eventId);
    if (!event) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    try {
      requireEventAccess(
        {
          user: { id: session.userId, email: "", fullName: "", isVerified: true },
          organizationId: session.organizationId,
          role: session.role as any,
        },
        event.organizationId,
        "STAFF"
      );
    } catch (authErr: any) {
      return NextResponse.json({ error: "FORBIDDEN", message: authErr.message }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    const attendees = await searchEventAttendees(eventId, query);
    return NextResponse.json({ attendees });
  } catch (error: any) {
    console.error("Attendee search error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
