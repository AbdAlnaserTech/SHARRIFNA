import { NextResponse } from "next/server";
import { getSavedSegments, createSavedSegment } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const segments = await getSavedSegments(id);
    return NextResponse.json(createSuccessResponse(segments));
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to fetch segments"), { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Segment name is required"), { status: 400 });
    }

    const segment = await createSavedSegment({
      eventId: id,
      name: body.name.trim(),
      description: body.description,
      filters: body.filters || {},
    });

    return NextResponse.json(createSuccessResponse(segment), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to create segment"), { status: 500 });
  }
}
