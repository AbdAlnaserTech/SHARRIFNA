import { NextResponse } from "next/server";
import { prisma, createRegistration } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { slug } = await params;

  let event: any = null;
  try {
    event = await prisma.event.findUnique({
      where: { slug: slug.toLowerCase() },
    });
  } catch {
    const { getEventsByOrganization } = await import("@sharrifna/database");
    const all = await getEventsByOrganization("any");
    event = all.find((e: any) => e.slug === slug.toLowerCase()) || null;
  }

  if (!event || event.status !== "PUBLISHED") {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Event is not publicly accessible or does not exist"),
      { status: 404 }
    );
  }

  try {
    const body = await request.json();

    if (!body.name || body.name.trim().length < 2) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Name is required and must have at least 2 characters", [
          { field: "name", issue: "Invalid length" },
        ]),
        { status: 400 }
      );
    }

    const reg = await createRegistration({
      eventId: event.id,
      name: body.name.trim(),
      email: body.email?.trim() || undefined,
      mobile: body.mobile?.trim() || undefined,
    });

    return NextResponse.json(createSuccessResponse(reg), { status: 201 });
  } catch (err: any) {
    if (err.message?.includes("CAPACITY_FULL")) {
      return NextResponse.json(createErrorResponse("CAPACITY_EXCEEDED", err.message), { status: 400 });
    }
    if (err.message?.includes("DUPLICATE_REGISTRATION")) {
      return NextResponse.json(createErrorResponse("CONFLICT", err.message), { status: 409 });
    }
    if (err.message?.includes("REGISTRATION_CLOSED") || err.message?.includes("REGISTRATION_NOT_STARTED")) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to submit registration"),
      { status: 500 }
    );
  }
}
