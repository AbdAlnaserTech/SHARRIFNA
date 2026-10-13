import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getOrCreateAIWallet } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  const session = getSession(token);
  if (!session) return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });

  const wallet = await getOrCreateAIWallet(session.organizationId);
  return NextResponse.json(createSuccessResponse(wallet));
}
