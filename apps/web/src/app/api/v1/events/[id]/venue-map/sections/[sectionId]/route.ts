import { NextRequest, NextResponse } from "next/server";
import { getSession, getEventById, updateVenueSection, deleteVenueSection, formatOperationalErrorResponse } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { updateVenueSectionSchema } from "@sharrifna/shared";

export async function PUT(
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
    const parsed = updateVenueSectionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "بيانات تحديث المنطقة غير صالحة", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const section = await updateVenueSection(sectionId, session.organizationId, parsed.data);
    return NextResponse.json({ success: true, data: section });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}

export async function DELETE(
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

    await deleteVenueSection(sectionId, session.organizationId);
    return NextResponse.json({ success: true, message: "تم حذف المنطقة والمقاعد التابعة لها بنجاح" });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
