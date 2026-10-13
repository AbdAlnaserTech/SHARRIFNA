import { NextRequest, NextResponse } from "next/server";
import { getSession, searchEventAttendees } from "@sharrifna/database";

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

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    const attendees = await searchEventAttendees(eventId, query);
    return NextResponse.json({ attendees });
  } catch (error: any) {
    console.error("Attendee search error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
