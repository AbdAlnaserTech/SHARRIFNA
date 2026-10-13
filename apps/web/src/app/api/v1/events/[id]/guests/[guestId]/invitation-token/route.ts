import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, rotateOrIssueInvitationToken } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string; guestId: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id, guestId } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
  }

  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as any,
      },
      event.organizationId,
      "ORGANIZER"
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  try {
    const tokenData = await rotateOrIssueInvitationToken(guestId);
    const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const invitationUrl = `${origin}/e/${event.slug}/invitation/${tokenData.rawInvitationToken}`;

    return NextResponse.json(
      createSuccessResponse({
        token: tokenData.rawInvitationToken,
        invitationUrl,
        createdAt: tokenData.tokenCreatedAt,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to generate invitation token"),
      { status: 500 }
    );
  }
}
