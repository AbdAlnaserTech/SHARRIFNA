import { NextRequest, NextResponse } from "next/server";
import { getEventBySlug, getEventMemoryAlbum, formatOperationalErrorResponse } from "@sharrifna/database";

export async function GET(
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
        { error: "FORBIDDEN", message: "Event album is only accessible for published events" },
        { status: 403 }
      );
    }

    const album = await getEventMemoryAlbum(event.id, event.organizationId);
    if (!album.isPublic) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "This event album is private" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        title: album.title,
        description: album.description,
        photos: album.photos,
      },
    });
  } catch (error: any) {
    const { status, body: errBody } = formatOperationalErrorResponse(error);
    return NextResponse.json(errBody, { status });
  }
}
