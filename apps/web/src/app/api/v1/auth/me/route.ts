import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, findUserById, getOrganizationById } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  let token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    }
  }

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

  // Enforce Disabled / Suspended User Security Behavior
  if ((user as any).isActive === false || (user as any).isSuspended === true) {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "ACCOUNT_DISABLED: Your user account has been disabled or suspended"),
      { status: 403 }
    );
  }

  const organization = await getOrganizationById(session.organizationId);

  // Dynamic role re-verification: Ensure role changes take immediate effect
  let activeRole = session.role;
  if (user.memberships && user.memberships.length > 0) {
    const currentMembership = user.memberships.find((m: any) => m.organizationId === session.organizationId);
    if (currentMembership) {
      activeRole = currentMembership.role;
    }
  }

  return NextResponse.json(
    createSuccessResponse({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        platformRole: (user as any).platformRole || null,
      },
      organization: organization
        ? {
            id: organization.id,
            name: organization.name,
            slug: organization.slug,
            status: organization.status,
            role: activeRole,
          }
        : null,
    })
  );
}
