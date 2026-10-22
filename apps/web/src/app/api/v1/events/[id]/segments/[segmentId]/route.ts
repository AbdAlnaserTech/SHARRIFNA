import { NextResponse } from "next/server";
import { deleteSavedSegment } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string; segmentId: string }>;
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id, segmentId } = await params;
    await deleteSavedSegment(segmentId, id);
    return NextResponse.json(createSuccessResponse({ deleted: true }));
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to delete segment"), { status: 500 });
  }
}
