import { NextResponse } from "next/server";
import { getInvitationTemplates } from "@sharrifna/database";
import { createSuccessResponse } from "@sharrifna/shared";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const templates = await getInvitationTemplates({ category });
  return NextResponse.json(createSuccessResponse(templates));
}
