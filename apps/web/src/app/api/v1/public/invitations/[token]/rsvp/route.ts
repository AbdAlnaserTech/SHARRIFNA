import { NextResponse } from "next/server";
import { findGuestByInvitationToken, submitRsvp } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ token: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { token } = await params;

  if (!token || token.trim().length === 0) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Token is required"), { status: 400 });
  }

  const guest = await findGuestByInvitationToken(token);
  if (!guest) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invitation link is invalid or has been revoked"),
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const status = body.status;

    if (status !== "CONFIRMED" && status !== "DECLINED") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Status must be CONFIRMED or DECLINED", [
          { field: "status", issue: "Invalid RSVP status" },
        ]),
        { status: 400 }
      );
    }

    const companionsConfirmed = status === "CONFIRMED" ? (Number(body.companionsConfirmed) || 0) : 0;
    const companionNames = Array.isArray(body.companionNames)
      ? body.companionNames.map((n: any) => String(n).trim()).filter((n: string) => n.length > 0)
      : [];

    if (companionsConfirmed > guest.companionsAllowed) {
      return NextResponse.json(
        createErrorResponse(
          "CAPACITY_EXCEEDED",
          `Allowed companions is ${guest.companionsAllowed}, requested ${companionsConfirmed}`
        ),
        { status: 400 }
      );
    }

    const rsvp = await submitRsvp({
      guestId: guest.id,
      status,
      companionsConfirmed,
      companionNames,
      notes: body.notes?.trim(),
    });

    return NextResponse.json(createSuccessResponse(rsvp), { status: 200 });
  } catch (err: any) {
    if (err.message?.includes("COMPANION_LIMIT_EXCEEDED")) {
      return NextResponse.json(createErrorResponse("CAPACITY_EXCEEDED", err.message), { status: 400 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to submit RSVP"),
      { status: 500 }
    );
  }
}
