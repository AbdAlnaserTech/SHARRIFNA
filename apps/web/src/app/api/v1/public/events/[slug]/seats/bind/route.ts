import { NextRequest, NextResponse } from "next/server";
import { prisma, confirmSeatBooking, formatOperationalErrorResponse, SeatingConflictError } from "@sharrifna/database";
import { confirmSeatBookingSchema } from "@sharrifna/shared";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const event = await prisma.event.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json({ error: "NOT_FOUND", message: "الفعالية غير موجودة" }, { status: 404 });
    }

    const json = await request.json();
    const parsed = confirmSeatBookingSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "بيانات تثبيت المقعد غير صالحة", details: parsed.error.format() },
        { status: 400 }
      );
    }

    await confirmSeatBooking(event.id, parsed.data);
    return NextResponse.json({ success: true, message: "تم تثبيت حجز المقاعد وربطها بالتذكرة بنجاح" });
  } catch (error: any) {
    if (error instanceof SeatingConflictError || error?.code === "SEAT_ALREADY_RESERVED" || error?.statusCode === 409) {
      return NextResponse.json(
        { error: "SEAT_ALREADY_RESERVED", message: error.message || "المقعد محجوز مسبقاً" },
        { status: 409 }
      );
    }
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
