import { NextResponse } from "next/server";
import { getInvitationTemplateById } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const template = await getInvitationTemplateById(id);
  if (!template) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Invitation template not found"), { status: 404 });
  }
  return NextResponse.json(createSuccessResponse(template));
}
