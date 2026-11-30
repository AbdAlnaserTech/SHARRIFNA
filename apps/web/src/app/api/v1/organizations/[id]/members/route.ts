import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getOrganizationById,
  findUserByEmail,
  createUser,
  addOrganizationMember,
  updateOrganizationMemberRole,
  removeOrganizationMember,
  checkTeamMemberLimit,
} from "@sharrifna/database";
import { requireOrganizationRole } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

function sanitizeMember(member: any) {
  return {
    id: member.id,
    userId: member.userId,
    organizationId: member.organizationId,
    role: member.role,
    createdAt: member.createdAt,
    fullName: member.user?.fullName || "عضو الفريق",
    email: member.user?.email || "",
  };
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const isSuperAdmin = (session as any).platformRole === "SUPER_ADMIN";
  if (session.organizationId !== id && !isSuperAdmin) {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "Access to this organization's team is denied"),
      { status: 403 }
    );
  }

  if (!isSuperAdmin) {
    try {
      requireOrganizationRole(
        {
          user: { id: session.userId, email: "", fullName: "", isVerified: true },
          organizationId: session.organizationId,
          role: session.role as any,
        },
        "ORGANIZER"
      );
    } catch (err: any) {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", err?.message || "Gate staff cannot access the organization team directory"),
        { status: 403 }
      );
    }
  }

  const org = await getOrganizationById(id);
  if (!org) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Organization not found"), { status: 404 });
  }

  const teamLimit = await checkTeamMemberLimit(id, 0);
  const members = (org.members || []).map(sanitizeMember);

  return NextResponse.json(
    createSuccessResponse({
      members,
      currentRole: session.role,
      teamLimit,
    })
  );
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const isSuperAdmin = (session as any).platformRole === "SUPER_ADMIN";
  if (session.organizationId !== id && !isSuperAdmin) {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "Access to this organization is denied"),
      { status: 403 }
    );
  }

  if (!isSuperAdmin) {
    try {
      requireOrganizationRole(
        {
          user: { id: session.userId, email: "", fullName: "", isVerified: true },
          organizationId: session.organizationId,
          role: session.role as any,
        },
        "OWNER"
      );
    } catch (err: any) {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", err?.message || "Only organization owners can add team members"),
        { status: 403 }
      );
    }
  }

  const body = await request.json().catch(() => ({}));
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const requestedRole = body?.role === "ORGANIZER" ? "ORGANIZER" : body?.role === "STAFF" ? "STAFF" : null;

  if (!email || !email.includes("@")) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Valid member email is required"),
      { status: 400 }
    );
  }
  if (!requestedRole) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Role must be ORGANIZER or STAFF"),
      { status: 400 }
    );
  }

  const org = await getOrganizationById(id);
  if (!org) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Organization not found"), { status: 404 });
  }

  try {
    let targetUser = await findUserByEmail(email);

    if (targetUser) {
      const alreadyInSameOrg = targetUser.memberships?.some((m: any) => m.organizationId === id);
      if (alreadyInSameOrg) {
        return NextResponse.json(
          createErrorResponse("CONFLICT", "Member is already part of this organization"),
          { status: 409 }
        );
      }
      const belongsElsewhere = targetUser.memberships?.some((m: any) => m.organizationId !== id);
      if (belongsElsewhere) {
        return NextResponse.json(
          createErrorResponse(
            "CONFLICT",
            "User belongs to another organization. Use a dedicated email for this team to keep tenant data strictly isolated."
          ),
          { status: 409 }
        );
      }
    } else {
      if (!fullName || fullName.length < 2) {
        return NextResponse.json(
          createErrorResponse("VALIDATION_ERROR", "Full name (min 2 chars) is required for new member accounts"),
          { status: 400 }
        );
      }
      if (!password || password.length < 8) {
        return NextResponse.json(
          createErrorResponse("VALIDATION_ERROR", "Password (min 8 characters) is required for new member accounts"),
          { status: 400 }
        );
      }
      targetUser = await createUser({
        email,
        fullName,
        password,
      });
    }

    const member = await addOrganizationMember(id, targetUser.id, requestedRole);

    return NextResponse.json(
      createSuccessResponse({
        member: {
          id: member.id,
          userId: targetUser.id,
          organizationId: id,
          role: member.role,
          fullName: targetUser.fullName,
          email: targetUser.email,
          createdAt: member.createdAt,
        },
      }),
      { status: 201 }
    );
  } catch (err: any) {
    if (err?.message?.includes("ENTITLEMENT_LIMIT_REACHED")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "Failed to add team member"),
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }
  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const isSuperAdmin = (session as any).platformRole === "SUPER_ADMIN";
  if (session.organizationId !== id && !isSuperAdmin) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", "Access denied"), { status: 403 });
  }
  if (!isSuperAdmin && session.role !== "OWNER") {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "Only organization owners can update member roles"),
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
  const role = ["ORGANIZER", "STAFF", "OWNER"].includes(body?.role) ? body.role : null;

  if (!userId || !role) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Valid userId and role (OWNER | ORGANIZER | STAFF) required"),
      { status: 400 }
    );
  }

  const org = await getOrganizationById(id);
  if (!org) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Organization not found"), { status: 404 });
  }

  const owners = (org.members || []).filter((m: any) => m.role === "OWNER");
  const targetMember = (org.members || []).find((m: any) => m.userId === userId);
  if (!targetMember) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Member not found"), { status: 404 });
  }

  if (targetMember.role === "OWNER" && role !== "OWNER" && owners.length <= 1) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Cannot downgrade the sole organization owner"),
      { status: 400 }
    );
  }

  const updated = await updateOrganizationMemberRole(id, userId, role);
  return NextResponse.json(createSuccessResponse({ member: updated }));
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }
  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const isSuperAdmin = (session as any).platformRole === "SUPER_ADMIN";
  if (session.organizationId !== id && !isSuperAdmin) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", "Access denied"), { status: 403 });
  }
  if (!isSuperAdmin && session.role !== "OWNER") {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "Only organization owners can remove team members"),
      { status: 403 }
    );
  }

  const url = new URL(request.url);
  const userId = url.searchParams.get("userId")?.trim() || "";
  if (!userId) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "userId query param is required"), { status: 400 });
  }

  const org = await getOrganizationById(id);
  if (!org) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Organization not found"), { status: 404 });
  }

  const targetMember = (org.members || []).find((m: any) => m.userId === userId);
  if (!targetMember) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Member not found"), { status: 404 });
  }
  const owners = (org.members || []).filter((m: any) => m.role === "OWNER");
  if (targetMember.role === "OWNER" && owners.length <= 1) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Cannot remove the sole organization owner"),
      { status: 400 }
    );
  }

  await removeOrganizationMember(id, userId);
  return NextResponse.json(createSuccessResponse({ removed: true, userId }));
}
