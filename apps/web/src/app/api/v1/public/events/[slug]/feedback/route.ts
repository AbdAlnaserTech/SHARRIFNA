import { NextRequest, NextResponse } from "next/server";
import {
  getEventBySlug,
  submitEventFeedback,
  getPublicEventWishes,
  formatOperationalErrorResponse,
} from "@sharrifna/database";
import { createFeedbackSchema } from "@sharrifna/shared";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const event = await getEventBySlug(slug);
    if (!event) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Event not found" }, { status: 404 });
    }

    if (event.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "Event wishes are only accessible for published events" },
        { status: 403 }
      );
    }

    const wishes = await getPublicEventWishes(event.id);
    return NextResponse.json({ success: true, data: { wishes } }, { status: 200 });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const event = await getEventBySlug(slug);
    if (!event) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Event not found" }, { status: 404 });
    }

    if (event.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "Event feedback is only accepted for published events" },
        { status: 403 }
      );
    }

    const rawBody = await request.json().catch(() => ({}));
    const parseRes = createFeedbackSchema.safeParse(rawBody);
    if (!parseRes.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", details: parseRes.error.flatten() },
        { status: 400 }
      );
    }

    const item = await submitEventFeedback(event.id, parseRes.data);
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
