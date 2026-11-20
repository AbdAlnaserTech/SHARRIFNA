import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getEventById,
  getGuestById,
  rotateOrIssueInvitationToken,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string; guestId: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id: eventId, guestId } = await params;

    // 1. Authenticate user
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
      return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
    }

    // 2. Validate Event Existence
    const event = await getEventById(eventId);
    if (!event) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
    }

    // 3. Enforce RBAC & Multi-tenant boundary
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
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message || "Forbidden"), { status: 403 });
    }

    // 4. Validate Guest Existence & Scoping (Must belong to this event)
    const guest = await getGuestById(guestId);
    if (!guest || guest.eventId !== eventId) {
      return NextResponse.json(
        createErrorResponse("NOT_FOUND", "Guest does not belong to this event or was not found"),
        { status: 404 }
      );
    }

    // 5. Check if token is permanently revoked
    if (guest.invitationTokenRevokedAt) {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", "This guest invitation link has been revoked"),
        { status: 400 }
      );
    }

    // 6. Obtain or issue stable cryptographic token
    const tokenResult = await rotateOrIssueInvitationToken(guestId);
    const rawInvitationToken = tokenResult.rawInvitationToken;

    // Determine accurate client origin
    const host = request.headers.get("host") || "localhost:3005";
    const proto = request.headers.get("x-forwarded-proto") || "http";
    const origin =
      request.headers.get("origin") ||
      `${proto}://${host}`;

    const normalizedSlug = encodeURIComponent(event.slug);
    const invitationUrl = `${origin}/e/${normalizedSlug}/invitation/${rawInvitationToken}`;

    return NextResponse.json(
      createSuccessResponse({
        guestId,
        eventId,
        invitationUrl,
        token: rawInvitationToken,
        createdAt: tokenResult.tokenCreatedAt,
      }),
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Failed to issue guest invitation token", err);
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to issue invitation token"),
      { status: 500 }
    );
  }
}
