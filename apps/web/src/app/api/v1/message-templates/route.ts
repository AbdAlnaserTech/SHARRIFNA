import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { listMessageTemplates, createMessageTemplate, getSession } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const channel = searchParams.get("channel") as any;
  const category = searchParams.get("category") as any;

  const templates = await listMessageTemplates(channel, category);
  return NextResponse.json(createSuccessResponse(templates));
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;
  if (!token) {
    return NextResponse.json(
      createErrorResponse("UNAUTHORIZED", "Authentication required to create message templates."),
      { status: 401 }
    );
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(
      createErrorResponse("UNAUTHORIZED", "Invalid session."),
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    if (!body.name || !body.content || !body.channel || !body.category) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Missing required fields (name, content, channel, category)."),
        { status: 400 }
      );
    }

    const template = await createMessageTemplate({
      organizationId: session.organizationId,
      name: body.name,
      description: body.description,
      channel: body.channel,
      category: body.category,
      subject: body.subject,
      content: body.content,
      isSystem: false,
    });

    return NextResponse.json(createSuccessResponse(template), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create template"),
      { status: 500 }
    );
  }
}
