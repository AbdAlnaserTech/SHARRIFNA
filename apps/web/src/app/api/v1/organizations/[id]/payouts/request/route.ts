import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, requestOrganizerPayout } from "@sharrifna/database";
import { requireOrganizationRole } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;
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
    if ((session as any).platformRole !== "SUPER_ADMIN") {
      requireOrganizationRole(
        {
          user: { id: session.userId, email: "", fullName: "", isVerified: true },
          organizationId: session.organizationId,
          role: session.role as any,
        },
        "ORGANIZER"
      );
    }

    const body = await request.json();
    if (!body.amountMinor || body.amountMinor <= 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "amountMinor must be a positive integer"),
        { status: 400 }
      );
    }

    const payout = await requestOrganizerPayout({
      organizationId: id,
      eventId: body.eventId,
      amountMinor: body.amountMinor,
      userId: session.userId,
      notes: body.notes,
    });

    return NextResponse.json(createSuccessResponse(payout));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Role")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
  }
}
