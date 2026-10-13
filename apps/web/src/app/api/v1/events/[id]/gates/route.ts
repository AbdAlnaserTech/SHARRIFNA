import { NextRequest, NextResponse } from "next/server";
import { getSession, getGatesByEvent, createGate } from "@sharrifna/database";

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

    const gates = await getGatesByEvent(eventId);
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
