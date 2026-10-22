import { NextResponse } from "next/server";
import { getNotifications, markAllNotificationsAsRead, markNotificationAsRead } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const organizationId = url.searchParams.get("organizationId");
    const eventId = url.searchParams.get("eventId") || undefined;
    const isReadParam = url.searchParams.get("isRead");
    const isRead = isReadParam !== null ? isReadParam === "true" : undefined;

    if (!organizationId) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "organizationId is required"), { status: 400 });
    }

    const notifications = await getNotifications({
      organizationId,
      eventId,
      isRead,
      limit: 50,
    });

    return NextResponse.json(createSuccessResponse(notifications));
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to fetch notifications"), { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { notificationId, markAll, organizationId, eventId } = body;

    if (markAll && organizationId) {
      const res = await markAllNotificationsAsRead(organizationId, eventId);
      return NextResponse.json(createSuccessResponse(res));
    }

    if (notificationId) {
      const res = await markNotificationAsRead(notificationId);
      return NextResponse.json(createSuccessResponse(res));
    }

    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Missing parameters"), { status: 400 });
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to update notification state"), { status: 500 });
  }
}
