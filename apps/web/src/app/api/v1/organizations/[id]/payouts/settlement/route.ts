import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getOrganizerSettlementOverview } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId") || undefined;

  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session || (session.organizationId !== id && (session as any).platformRole !== "SUPER_ADMIN")) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", "Access to this organization is denied"), {
      status: 403,
    });
  }

  try {
    const settlement = await getOrganizerSettlementOverview(id, eventId);
    return NextResponse.json(createSuccessResponse(settlement));
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
  }
}
