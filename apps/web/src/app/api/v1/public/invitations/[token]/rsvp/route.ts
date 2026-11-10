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

  // Validate event slug binding if query param is present
  const { searchParams } = new URL(request.url);
  const rawQuerySlug = searchParams.get("slug");
  let decodedQuerySlug: string | null = null;
  if (rawQuerySlug) {
    try {
      decodedQuerySlug = decodeURIComponent(rawQuerySlug);
    } catch {
      decodedQuerySlug = rawQuerySlug;
    }
  }
  if (rawQuerySlug && guest.event.slug !== rawQuerySlug && guest.event.slug !== decodedQuerySlug) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invitation link does not belong to this event"),
      { status: 404 }
    );
  }

  // Check deadline
  const registrationCloseAt = (guest.event as any)?.registrationCloseAt;
  if (registrationCloseAt && new Date(registrationCloseAt).getTime() <= Date.now()) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "The RSVP and registration deadline for this event has passed."),
      { status: 400 }
    );
  }

  try {
    const body = await request.json();

    // Validate body slug if provided
    if (body.slug) {
      let decodedBodySlug = body.slug;
      try {
        decodedBodySlug = decodeURIComponent(body.slug);
      } catch {}
      if (guest.event.slug !== body.slug && guest.event.slug !== decodedBodySlug) {
        return NextResponse.json(
          createErrorResponse("NOT_FOUND", "Invitation link does not belong to this event"),
          { status: 404 }
        );
      }
    }

    const status = body.status;

    if (status !== "CONFIRMED" && status !== "DECLINED") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Status must be CONFIRMED or DECLINED", [
          { field: "status", issue: "Invalid RSVP status" },
        ]),
        { status: 400 }
      );
    }

    let companionsConfirmed = 0;
    if (status === "CONFIRMED") {
      if (body.companionsConfirmed !== undefined && body.companionsConfirmed !== null) {
        const parsed = Number(body.companionsConfirmed);
        if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 0) {
          return NextResponse.json(
            createErrorResponse("VALIDATION_ERROR", "Companion count must be a non-negative integer", [
              { field: "companionsConfirmed", issue: "Must be a non-negative integer" },
            ]),
            { status: 400 }
          );
        }
        companionsConfirmed = parsed;
      }
    }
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

    let combinedNotes = body.notes?.trim() || "";
    const dietary = body.dietaryRequirements?.trim() || body.dietaryNotes?.trim();
    if (dietary) {
      combinedNotes = combinedNotes ? `[Dietary: ${dietary}] ${combinedNotes}` : `[Dietary: ${dietary}]`;
    }

    const rsvp = await submitRsvp({
      guestId: guest.id,
      status,
      companionsConfirmed,
      companionNames,
      notes: combinedNotes || undefined,
    });

    return NextResponse.json(createSuccessResponse(rsvp), { status: 200 });
  } catch (err: any) {
    if (err.message?.includes("INVALID_COMPANION_COUNT")) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
    }
    if (err.message?.includes("COMPANION_LIMIT_EXCEEDED")) {
      return NextResponse.json(createErrorResponse("CAPACITY_EXCEEDED", err.message), { status: 400 });
    }
    if (err.message?.includes("REGISTRATION_CLOSED")) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to submit RSVP"),
      { status: 500 }
    );
  }
}
