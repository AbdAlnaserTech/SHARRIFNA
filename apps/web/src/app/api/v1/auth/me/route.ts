import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, findUserById, getOrganizationById } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Session expired or invalid"), { status: 401 });
  }

  const user = await findUserById(session.userId);
  if (!user) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "User not found"), { status: 404 });
  }

  const organization = await getOrganizationById(session.organizationId);

  return NextResponse.json(
    createSuccessResponse({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
      organization: organization
        ? {
            id: organization.id,
            name: organization.name,
            slug: organization.slug,
            role: session.role,
          }
        : null,
    })
  );
}
