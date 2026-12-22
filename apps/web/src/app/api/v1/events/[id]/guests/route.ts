import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getSession, getEventById, getGuestsByEvent, createGuest } from "@sharrifna/database";
import { requireEventAccess, type SessionContext } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const MOBILE_PATTERN = /^[+\d][\d\s\-()]{6,20}$/;

const CreateGuestSchema = z.object({
  name: z.string().trim().min(2, "Guest name must be at least 2 characters").max(120).optional(),
  fullName: z.string().trim().min(2, "Guest name must be at least 2 characters").max(120).optional(),
  email: z.string().trim().toLowerCase().email("Invalid email format").optional().or(z.literal("")),
  mobile: z
    .string()
    .trim()
    .regex(MOBILE_PATTERN, "Invalid mobile number format")
    .optional()
    .or(z.literal("")),
  guestGroupId: z.string().trim().optional().or(z.literal("")),
  groupId: z.string().trim().optional().or(z.literal("")),
  companionsAllowed: z.coerce.number().int().min(0).max(20).optional().default(0),
  accessType: z.enum(["VIP", "GENERAL", "STAFF"]).optional().default("GENERAL"),
  notes: z.string().trim().max(500).optional(),
  seatInfo: z.string().trim().max(500).optional(),
});

function normalizeDigits(raw?: string | null): string {
  return (raw || "").replace(/\D+/g, "");
}

export async function GET(request: Request, { params }: RouteParams) {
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

  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
  }

  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as SessionContext["role"],
      },
      event.organizationId
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Forbidden";
    return NextResponse.json(createErrorResponse("FORBIDDEN", message), { status: 403 });
  }

  const url = new URL(request.url);
  const groupId = url.searchParams.get("groupId") || undefined;
  const rawRsvp = url.searchParams.get("rsvpStatus");
  const rsvpStatus =
    rawRsvp === "PENDING" || rawRsvp === "CONFIRMED" || rawRsvp === "DECLINED"
      ? rawRsvp
      : undefined;
  const search = url.searchParams.get("search") || undefined;

  const guests = await getGuestsByEvent(id, { groupId, rsvpStatus, search });
  return NextResponse.json(createSuccessResponse(guests));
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

  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
  }

  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as SessionContext["role"],
      },
      event.organizationId,
      "ORGANIZER"
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Forbidden";
    return NextResponse.json(createErrorResponse("FORBIDDEN", message), { status: 403 });
  }

  try {
    const rawBody: unknown = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid JSON payload"),
        { status: 400 }
      );
    }

    const parsed = CreateGuestSchema.safeParse(rawBody);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        issue: issue.message,
      }));
      return NextResponse.json(
        createErrorResponse(
          "VALIDATION_ERROR",
          details[0]?.issue || "Invalid guest data",
          details
        ),
        { status: 400 }
      );
    }

    const input = parsed.data;
    const guestName = (input.name || input.fullName || "").trim();
    if (!guestName) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Guest name is required", [{ field: "name", issue: "Required" }]),
        { status: 400 }
      );
    }

    const normalizedEmail = input.email ? input.email.trim().toLowerCase() : undefined;
    const normalizedMobile = input.mobile ? input.mobile.trim() : undefined;
    const mobileDigits = normalizeDigits(normalizedMobile);

    // Duplicate guest prevention within the same event
    if (normalizedEmail || mobileDigits.length >= 7) {
      const existingGuests = await getGuestsByEvent(id);
      const duplicate = existingGuests.find((g: { email?: string | null; mobile?: string | null }) => {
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
            "يوجد ضيف مسجل مسبقاً بنفس البريد الإلكتروني أو رقم الجوال في هذه الفعالية"
          ),
          { status: 409 }
        );
      }
    }

    const guest = await createGuest({
      eventId: id,
      name: guestName,
      mobile: normalizedMobile,
      email: normalizedEmail,
      guestGroupId: input.guestGroupId || input.groupId || undefined,
      companionsAllowed: input.companionsAllowed ?? 0,
      accessType: input.accessType || "GENERAL",
      notes: input.notes ?? input.seatInfo,
    });

    return NextResponse.json(createSuccessResponse(guest), { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create guest";
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}
