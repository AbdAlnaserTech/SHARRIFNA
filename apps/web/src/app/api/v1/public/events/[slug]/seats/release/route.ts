import { NextRequest, NextResponse } from "next/server";
import { prisma, releaseSeatsHold, formatOperationalErrorResponse } from "@sharrifna/database";
import { releaseSeatsHoldSchema } from "@sharrifna/shared";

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
    const parsed = releaseSeatsHoldSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "بيانات فك الحجز غير صالحة", details: parsed.error.format() },
        { status: 400 }
      );
    }

    await releaseSeatsHold(event.id, parsed.data);
    return NextResponse.json({ success: true, message: "تم تحرير حجز المقاعد بنجاح" });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
