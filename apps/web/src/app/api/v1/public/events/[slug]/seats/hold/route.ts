import { NextRequest, NextResponse } from "next/server";
import { prisma, holdSeats, formatOperationalErrorResponse, SeatingConflictError } from "@sharrifna/database";
import { holdSeatsSchema } from "@sharrifna/shared";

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
    const parsed = holdSeatsSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "بيانات حجز المقاعد غير صالحة", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const result = await holdSeats(event.id, parsed.data);
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    if (error instanceof SeatingConflictError || error?.code === "SEAT_ALREADY_RESERVED" || error?.statusCode === 409) {
      return NextResponse.json(
        { error: "SEAT_ALREADY_RESERVED", message: error.message || "المقعد محجوز مسبقاً أو قيد الحجز من عميل آخر" },
        { status: 409 }
      );
    }
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
