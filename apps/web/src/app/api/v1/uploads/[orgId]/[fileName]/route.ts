import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

const SAFE_ORG_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const SAFE_FILE_REGEX = /^[a-f0-9-]{8,64}\.(png|jpg|webp)$/i;

function getMimeType(ext: string): string {
  switch (ext.toLowerCase()) {
    case "png":
      return "image/png";
    case "jpg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    default:
      return "application/octet-stream";
  }
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ orgId: string; fileName: string }> }
) {
  const { orgId, fileName } = await context.params;

  if (!SAFE_ORG_REGEX.test(orgId) || !SAFE_FILE_REGEX.test(fileName)) {
    return NextResponse.json({ error: "Invalid asset path" }, { status: 400 });
  }

  const uploadsRoot = path.resolve(process.env.STORAGE_LOCAL_DIR || path.join(process.cwd(), ".uploads"));
  const resolvedPath = path.resolve(uploadsRoot, orgId, fileName);

  if (!resolvedPath.startsWith(uploadsRoot + path.sep)) {
    return NextResponse.json({ error: "Forbidden path" }, { status: 403 });
  }

  try {
    const fileBuffer = await fs.readFile(resolvedPath);
    const ext = fileName.split(".").pop() || "png";
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": getMimeType(ext),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }
}
