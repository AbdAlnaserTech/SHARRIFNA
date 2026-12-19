import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getSession, getEventById, getGuestsByEvent, getGuestById, updateGuest, deleteGuest } from "@sharrifna/database";
import { requireEventAccess, type AuthContext } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string; guestId: string }>;
}

const MOBILE_PATTERN = /^[+\d][\d\s\-()]{6,20}$/;

const UpdateGuestSchema = z.object({
  name: z.string().trim().min(2, "Guest name must be at least 2 characters").max(120).optional(),
  email: z.string().trim().toLowerCase().email("Invalid email format").optional().or(z.literal("")),
  mobile: z
    .string()
    .trim()
    .regex(MOBILE_PATTERN, "Invalid mobile number format")
    .optional()
    .or(z.literal("")),
  guestGroupId: z.string().trim().nullable().optional(),
  companionsAllowed: z.coerce.number().int().min(0).max(20).optional(),
  accessType: z.string().trim().min(1).max(32).optional(),
  rsvpStatus: z.enum(["PENDING", "CONFIRMED", "DECLINED", "MAYBE"]).optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  seatInfo: z.string().trim().max(500).nullable().optional(),
});

function normalizeDigits(raw?: string | null): string {
  return (raw || "").replace(/\D+/g, "");
}

export async function GET(request: Request, { params }: RouteParams) {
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
        role: session.role as AuthContext["role"],
      },
      event.organizationId
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Forbidden";
    return NextResponse.json(createErrorResponse("FORBIDDEN", message), { status: 403 });
  }

  const guest = await getGuestById(guestId);
  if (!guest || guest.eventId !== id) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Guest not found"), { status: 404 });
  }

  return NextResponse.json(createSuccessResponse(guest));
}

export async function PATCH(request: Request, { params }: RouteParams) {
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
        role: session.role as AuthContext["role"],
      },
      event.organizationId,
      "ORGANIZER"
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Forbidden";
    return NextResponse.json(createErrorResponse("FORBIDDEN", message), { status: 403 });
  }

  try {
    const existingGuest = await getGuestById(guestId);
    if (!existingGuest || existingGuest.eventId !== id) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Guest not found"), { status: 404 });
    }

    const rawBody: unknown = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid JSON payload"),
        { status: 400 }
      );
    }

    const parsed = UpdateGuestSchema.safeParse(rawBody);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        issue: issue.message,
      }));
      return NextResponse.json(
        createErrorResponse(
          "VALIDATION_ERROR",
          details[0]?.issue || "Invalid guest update payload",
          details
        ),
        { status: 400 }
      );
    }

    const input = parsed.data;
    const normalizedEmail =
      input.email !== undefined ? input.email.trim().toLowerCase() || undefined : undefined;
    const normalizedMobile =
      input.mobile !== undefined ? input.mobile.trim() || undefined : undefined;
    const mobileDigits = normalizeDigits(normalizedMobile);

    if (normalizedEmail || mobileDigits.length >= 7) {
      const allGuests = await getGuestsByEvent(id);
      const duplicate = allGuests.find((g) => {
        if (g.id === guestId) return false;
        const emailMatch =
          Boolean(normalizedEmail) &&
          typeof g.email === "string" &&
          g.email.trim().toLowerCase() === normalizedEmail;
        const phoneMatch =
          mobileDigits.length >= 7 && normalizeDigits(g.mobile) === mobileDigits;
        return emailMatch || phoneMatch;
      });
      if (duplicate) {
        return NextResponse.json(
          createErrorResponse(
            "CONFLICT",
            "يوجد ضيف آخر مسجل بنفس البريد الإلكتروني أو رقم الجوال في هذه الفعالية"
          ),
          { status: 409 }
        );
      }
    }

    const updatePayload: Parameters<typeof updateGuest>[1] = {};
    if (input.name !== undefined) updatePayload.name = input.name;
    if (input.email !== undefined) updatePayload.email = normalizedEmail;
    if (input.mobile !== undefined) updatePayload.mobile = normalizedMobile;
    if (input.guestGroupId !== undefined) updatePayload.guestGroupId = input.guestGroupId || undefined;
    if (input.companionsAllowed !== undefined) updatePayload.companionsAllowed = input.companionsAllowed;
    if (input.accessType !== undefined) updatePayload.accessType = input.accessType;
    if (input.rsvpStatus !== undefined) updatePayload.rsvpStatus = input.rsvpStatus;
    const resolvedNotes = input.notes !== undefined ? input.notes : input.seatInfo;
    if (resolvedNotes !== undefined) updatePayload.notes = resolvedNotes ?? undefined;

    const updated = await updateGuest(guestId, updatePayload);
    const updatedNotes = "notes" in updated ? updated.notes : undefined;
    return NextResponse.json(
      createSuccessResponse({
        ...updated,
        seatInfo: updatedNotes,
      })
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update guest";
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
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
        role: session.role as AuthContext["role"],
      },
      event.organizationId,
      "ORGANIZER"
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Forbidden";
    return NextResponse.json(createErrorResponse("FORBIDDEN", message), { status: 403 });
  }

  try {
    const existingGuest = await getGuestById(guestId);
    if (!existingGuest || existingGuest.eventId !== id) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Guest not found"), { status: 404 });
    }

    await deleteGuest(guestId);
    return NextResponse.json(createSuccessResponse({ deleted: true, guestId }));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete guest";
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}
