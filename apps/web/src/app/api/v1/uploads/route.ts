import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getSession } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse, S3StorageProvider } from "@sharrifna/shared";

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB

function getUploadsRoot(): string {
  return path.resolve(process.env.STORAGE_LOCAL_DIR || path.join(process.cwd(), ".uploads"));
}

function detectAllowedImageFormat(buf: Buffer): { ext: ".png" | ".jpg" | ".webp"; mimeType: string } | null {
  if (buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: ".png", mimeType: "image/png" };
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: ".jpg", mimeType: "image/jpeg" };
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: ".webp", mimeType: "image/webp" };
  }

  return null;
}

function shouldUseInlineServerlessFallback(): boolean {
  return Boolean(process.env.VERCEL && !process.env.STORAGE_LOCAL_DIR);
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Missing image file field"),
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Image size must be between 1 byte and 3 MB"),
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const detected = detectAllowedImageFormat(bytes);

    if (!detected) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Unsupported image format. Allowed: PNG, JPG, WebP"),
        { status: 400 }
      );
    }

    const safeOrgId = (session.organizationId || "org_default").replace(/[^a-zA-Z0-9_-]/g, "") || "org_default";
    const fileName = `${crypto.randomUUID()}${detected.ext}`;

    // 1. Prefer durable Object Storage (Cloudflare R2 / AWS S3) when configured
    const storageProviderMode = (process.env.STORAGE_PROVIDER || "").trim().toUpperCase();
    const hasObjectStorageCreds = Boolean(
      process.env.STORAGE_ACCESS_KEY_ID && process.env.STORAGE_SECRET_ACCESS_KEY
    );
    if ((storageProviderMode === "R2" || storageProviderMode === "S3") && hasObjectStorageCreds) {
      const storage = new S3StorageProvider();
      const uploaded = await storage.uploadObjectBuffer({
        key: `uploads/${safeOrgId}/${fileName}`,
        body: bytes,
        contentType: detected.mimeType,
        isPublic: true,
      });
      return NextResponse.json(
        createSuccessResponse({
          url: uploaded.url,
          key: uploaded.key,
          fileName,
          mimeType: detected.mimeType,
          size: bytes.length,
          storageMode: "OBJECT_STORAGE",
        }),
        { status: 201 }
      );
    }

    // 2. On Vercel Serverless without durable object storage, use validated inline fallback
    if (shouldUseInlineServerlessFallback()) {
      const dataUrl = `data:${detected.mimeType};base64,${bytes.toString("base64")}`;
      return NextResponse.json(
        createSuccessResponse({
          url: dataUrl,
          fileName,
          mimeType: detected.mimeType,
          size: bytes.length,
          storageMode: "INLINE_SERVERLESS",
        }),
        { status: 201 }
      );
    }

    const orgDir = path.join(getUploadsRoot(), safeOrgId);

    await fs.mkdir(orgDir, { recursive: true });
    await fs.writeFile(path.join(orgDir, fileName), bytes);

    return NextResponse.json(
      createSuccessResponse({
        url: `/api/v1/uploads/${safeOrgId}/${fileName}`,
        fileName,
        mimeType: detected.mimeType,
        size: bytes.length,
        storageMode: "LOCAL_DISK",
      }),
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "Upload failed"),
      { status: 500 }
    );
  }
}
