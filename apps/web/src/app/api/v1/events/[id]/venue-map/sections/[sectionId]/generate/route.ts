import { NextRequest, NextResponse } from "next/server";
import { getSession, getEventById, batchGenerateSeats, formatOperationalErrorResponse } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { batchGenerateSeatsSchema } from "@sharrifna/shared";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sectionId: string }> }
) {
  try {
    const { id: eventId, sectionId } = await params;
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

    const json = await request.json();
    const payload = { ...json, sectionId };
    const parsed = batchGenerateSeatsSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "بيانات توليد الصفوف غير صالحة", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const result = await batchGenerateSeats(eventId, session.organizationId, parsed.data);
    return NextResponse.json({
      success: true,
      data: result,
      message: `تم توليد ${result.createdCount} مقعداً وتحديث سعة المنطقة إلى ${result.sectionCapacity} بنجاح`,
    });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
