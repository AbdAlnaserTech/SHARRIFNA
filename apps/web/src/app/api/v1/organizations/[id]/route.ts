import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getOrganizationById } from "@sharrifna/database";
import { requireOrganizationRole } from "@sharrifna/auth";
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
  if (!session || session.organizationId !== id) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", "Access to this organization is denied"), { status: 403 });
  }

  const org = await getOrganizationById(id);
  if (!org) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Organization not found"), { status: 404 });
  }

  return NextResponse.json(createSuccessResponse(org));
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session || session.organizationId !== id) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", "Access to this organization is denied"), { status: 403 });
  }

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
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  const org = await getOrganizationById(id);
  if (!org) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Organization not found"), { status: 404 });
  }

  const body = await request.json();
  if (body.name) org.name = body.name;
  if (body.logoUrl !== undefined) org.logoUrl = body.logoUrl;

  return NextResponse.json(createSuccessResponse(org));
}
