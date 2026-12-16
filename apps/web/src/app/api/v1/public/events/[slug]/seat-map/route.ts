import { NextRequest, NextResponse } from "next/server";
import { getPublicSeatMap, formatOperationalErrorResponse } from "@sharrifna/database";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const seatMapData = await getPublicSeatMap(slug);
    return NextResponse.json({ success: true, data: seatMapData });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
