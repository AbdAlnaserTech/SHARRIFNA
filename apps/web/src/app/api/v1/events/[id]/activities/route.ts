import { NextRequest, NextResponse } from "next/server";
import {
  getSession,
  getEventById,
  listHostEventActivities,
  updateEventActivityStatus,
  deleteEventActivity,
  ActivityMigrationPendingError,
  formatOperationalErrorResponse,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import {
  createErrorResponse,
  createSuccessResponse,
  invitationActivityQuerySchema,
  updateActivityStatusSchema,
} from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function authorizeEvent(
  request: NextRequest,
  eventId: string,
  minRole: "STAFF" | "ORGANIZER"
) {
  const sessionToken = request.cookies.get("sharrifna_session")?.value;
  if (!sessionToken) {
    return { error: NextResponse.json(createErrorResponse("UNAUTHORIZED", "Unauthorized"), { status: 401 }) };
  }
  const session = getSession(sessionToken);
  if (!session) {
    return { error: NextResponse.json(createErrorResponse("UNAUTHORIZED", "Unauthorized"), { status: 401 }) };
  }
  const event = await getEventById(eventId);
  if (!event) {
    return { error: NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 }) };
  }
  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as any,
      },
      event.organizationId,
      minRole
    );
  } catch (authErr: any) {
    return {
      error: NextResponse.json(createErrorResponse("FORBIDDEN", authErr.message || "Forbidden"), {
        status: 403,
      }),
    };
  }
  return { session, event };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: eventId } = await params;
    const auth = await authorizeEvent(request, eventId, "STAFF");
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const parsed = invitationActivityQuerySchema.safeParse({
      moduleKey: searchParams.get("moduleKey") || undefined,
      status: searchParams.get("status") || undefined,
    });
    if (!parsed.success) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid activity filter query"),
        { status: 400 }
      );
    }

    const items = await listHostEventActivities(
      eventId,
      parsed.data.moduleKey,
      parsed.data.status
    );
    return NextResponse.json(createSuccessResponse({ items }));
  } catch (err) {
    if (err instanceof ActivityMigrationPendingError) {
      return NextResponse.json(createErrorResponse("SERVICE_UNAVAILABLE", err.message), {
        status: 503,
      });
    }
    const { status, body } = formatOperationalErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: eventId } = await params;
    const auth = await authorizeEvent(request, eventId, "ORGANIZER");
    if (auth.error) return auth.error;

    const rawBody = await request.json().catch(() => null);
    const parsed = updateActivityStatusSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid moderation payload"),
        { status: 400 }
      );
    }

    const updated = await updateEventActivityStatus(
      eventId,
      parsed.data.activityId,
      parsed.data.status
    );
    if (!updated) {
      return NextResponse.json(
        createErrorResponse("NOT_FOUND", "Activity item not found"),
        { status: 404 }
      );
    }

    return NextResponse.json(createSuccessResponse({ item: updated }));
  } catch (err) {
    if (err instanceof ActivityMigrationPendingError) {
      return NextResponse.json(createErrorResponse("SERVICE_UNAVAILABLE", err.message), {
        status: 503,
      });
    }
    const { status, body } = formatOperationalErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: eventId } = await params;
    const auth = await authorizeEvent(request, eventId, "ORGANIZER");
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const activityId = searchParams.get("activityId")?.trim();
    if (!activityId) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "activityId query parameter is required"),
        { status: 400 }
      );
    }

    const removed = await deleteEventActivity(eventId, activityId);
    if (!removed) {
      return NextResponse.json(
        createErrorResponse("NOT_FOUND", "Activity item not found"),
        { status: 404 }
      );
    }

    return NextResponse.json(createSuccessResponse({ deleted: true, id: activityId }));
  } catch (err) {
    if (err instanceof ActivityMigrationPendingError) {
      return NextResponse.json(createErrorResponse("SERVICE_UNAVAILABLE", err.message), {
        status: 503,
      });
    }
    const { status, body } = formatOperationalErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
