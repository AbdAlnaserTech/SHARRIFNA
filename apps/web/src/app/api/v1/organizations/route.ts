import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, createOrganization, getOrganizationById } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  try {
    const body = await request.json();
    const { name } = body;

    if (!name || name.trim().length === 0) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Organization name is required"), { status: 400 });
    }

    const org = await createOrganization({
      name,
      userId: session.userId,
    });

    return NextResponse.json(createSuccessResponse(org), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create organization"),
      { status: 500 }
    );
  }
}
