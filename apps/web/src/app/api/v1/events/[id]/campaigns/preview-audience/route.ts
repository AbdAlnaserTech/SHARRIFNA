import { NextResponse } from "next/server";
import { previewCampaignAudience } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { targetType = "ALL_GUESTS", targetGroupId, rsvpStatus, channel = "WHATSAPP" } = body;

    const preview = await previewCampaignAudience(id, {
      targetType,
      targetGroupId,
      rsvpStatus,
      channel,
    });

    return NextResponse.json(createSuccessResponse(preview));
  } catch (err: any) {
    console.error("Audience preview failed", err);
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to compile audience preview"), { status: 500 });
  }
}
