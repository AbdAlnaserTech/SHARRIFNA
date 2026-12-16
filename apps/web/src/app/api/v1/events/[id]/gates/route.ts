import { NextRequest, NextResponse } from "next/server";
import { getSession, getGatesByEvent, createGate, getEventById } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;
    const sessionToken = request.cookies.get("sharrifna_session")?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }
    const session = getSession(sessionToken);

    if (!session) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const event = await getEventById(eventId);
    if (!event) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    try {
      requireEventAccess(
        {
          user: { id: session.userId, email: "", fullName: "", isVerified: true },
          organizationId: session.organizationId,
          role: session.role as any,
        },
        event.organizationId,
        "STAFF"
      );
    } catch (authErr: any) {
      return NextResponse.json({ error: "FORBIDDEN", message: authErr.message }, { status: 403 });
    }

    let gates = await getGatesByEvent(eventId);
    if (gates.length === 0) {
      const defaultGate = await createGate({
        eventId,
        name: "البوابة الرئيسية",
        description: "بوابة الدخول الرئيسية للفعالية",
      });
      gates = [defaultGate];
    }

    return NextResponse.json({ gates });
  } catch (error: any) {
    console.error("Get gates error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;
    const sessionToken = request.cookies.get("sharrifna_session")?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }
    const session = getSession(sessionToken);

    if (!session) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const event = await getEventById(eventId);
    if (!event) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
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
    } catch (authErr: any) {
      return NextResponse.json({ error: "FORBIDDEN", message: authErr.message }, { status: 403 });
    }

    const body = await request.json();
    const gate = await createGate({
      eventId,
      name: body.name,
      description: body.description,
    });

    return NextResponse.json({ gate });
  } catch (error: any) {
    console.error("Create gate error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
