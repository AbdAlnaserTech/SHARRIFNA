import { NextResponse } from "next/server";
import { getPlans } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const audienceType = searchParams.get("audienceType") as "B2C" | "B2B" | undefined;
    const plans = await getPlans(audienceType ? { audienceType } : undefined);
    return NextResponse.json(createSuccessResponse(plans));
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", err.message), { status: 500 });
  }
}
