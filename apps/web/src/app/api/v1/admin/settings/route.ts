import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getAllPlatformSettings, setPlatformSetting } from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET() {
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
    requirePlatformAdmin(
      {
        user: {
          id: session.userId,
          email: "",
          fullName: "",
          isVerified: true,
          platformRole: (session as any).platformRole,
        },
        platformRole: (session as any).platformRole,
      },
      "SUPPORT"
    );

    const settings = await getAllPlatformSettings();
    return NextResponse.json(createSuccessResponse(settings));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}

export async function PATCH(request: Request) {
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
    // Only SUPER_ADMIN can modify platform settings & emergency flags
    requirePlatformAdmin(
      {
        user: {
          id: session.userId,
          email: "",
          fullName: "",
          isVerified: true,
          platformRole: (session as any).platformRole,
        },
        platformRole: (session as any).platformRole,
      },
      "SUPER_ADMIN"
    );

    const body = await request.json();
    if (!body.key || typeof body.value !== "string") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Setting key and string value are required"),
        { status: 400 }
      );
    }

    // Strict validation: Keys must follow standard uppercase alphanumeric pattern
    if (!/^[A-Z0-9_]{3,64}$/.test(body.key)) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid setting key format. Must be 3-64 uppercase characters (A-Z, 0-9, _)"),
        { status: 400 }
      );
    }

    // Safety Invariant: Reject malicious injection patterns (raw HTML tags, scripts, SQL statements)
    const lowerValue = body.value.toLowerCase();
    if (
      lowerValue.includes("<script") ||
      lowerValue.includes("javascript:") ||
      lowerValue.includes("<iframe") ||
      lowerValue.includes("drop table") ||
      lowerValue.includes("truncate")
    ) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Setting value contains disallowed executable code or unsafe expressions"),
        { status: 400 }
      );
    }

    // Enforce well-formed values for tax settings
    if (body.key === "VAT_REGISTERED" && body.value !== "true" && body.value !== "false") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "VAT_REGISTERED must be 'true' or 'false'"),
        { status: 400 }
      );
    }

    if (body.key === "VAT_RATE_PERCENT") {
      const rate = Number(body.value);
      if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        return NextResponse.json(
          createErrorResponse("VALIDATION_ERROR", "VAT_RATE_PERCENT must be a valid number between 0 and 100"),
          { status: 400 }
        );
      }
    }

    const setting = await setPlatformSetting({
      key: body.key,
      value: body.value,
      description: body.description,
      isPublic: body.isPublic,
      adminUserId: session.userId,
    });

    return NextResponse.json(createSuccessResponse(setting));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
