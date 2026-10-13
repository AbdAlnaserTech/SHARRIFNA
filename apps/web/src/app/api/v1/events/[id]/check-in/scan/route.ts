import { NextRequest, NextResponse } from "next/server";
import { getSession, getEventById, processAtomicCheckIn } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

export async function POST(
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

    // Feature Flag Enforcement: CHECKIN_ENABLED
    const { getPlatformSetting } = await import("@sharrifna/database");
    const checkinFlag = await getPlatformSetting("CHECKIN_ENABLED", "true");
    if (checkinFlag === "false") {
      return NextResponse.json(
        { error: "FEATURE_FLAG_DISABLED", message: "Check-in scanning is temporarily suspended by platform administrators." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { credential, gateId, deviceId } = body;

    if (!credential) {
      return NextResponse.json({ error: "CREDENTIAL_REQUIRED" }, { status: 400 });
    }

    const result = await processAtomicCheckIn({
      eventId,
      credentialToken: credential,
      gateId,
      staffUserId: session.userId,
      deviceId,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Check-in scan error", error);
    return NextResponse.json(
      { status: "ERROR", message: error.message || "حدث خطأ أثناء فحص التذكرة" },
      { status: 500 }
    );
  }
}
