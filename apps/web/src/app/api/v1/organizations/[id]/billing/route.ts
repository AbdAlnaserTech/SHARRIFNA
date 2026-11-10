import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getOrganizationBillingSummary } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session || (session.organizationId !== id && (session as any).platformRole !== "SUPER_ADMIN")) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", "Access to this organization's billing is denied"), {
      status: 403,
    });
  }

  try {
    const summary = await getOrganizationBillingSummary(id);
    return NextResponse.json(createSuccessResponse(summary));
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", err.message), { status: 404 });
  }
}
