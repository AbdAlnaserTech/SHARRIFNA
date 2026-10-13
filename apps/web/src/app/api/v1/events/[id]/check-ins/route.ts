import { NextRequest, NextResponse } from "next/server";
import { getSession, getEventAttendanceMetrics, getEventCheckInFeed } from "@sharrifna/database";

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

    const [metrics, feed] = await Promise.all([
      getEventAttendanceMetrics(eventId),
      getEventCheckInFeed(eventId, 50),
    ]);

    return NextResponse.json({
      metrics,
      feed,
    });
  } catch (error: any) {
    console.error("Attendance dashboard error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
