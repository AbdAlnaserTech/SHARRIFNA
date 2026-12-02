import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getAdminUsersList, createAdminPlatformUser } from "@sharrifna/database";
import { requirePlatformAdmin, hashPassword } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const platformRole = (searchParams.get("platformRole") as any) || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const result = await getAdminUsersList({ search, platformRole, page, limit });
    return NextResponse.json(createSuccessResponse(result));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}

export async function POST(request: Request) {
  let token: string | undefined;
  try {
    const cookieStore = await cookies();
    token = cookieStore.get("sharrifna_session")?.value;
  } catch {
    // Fallback cleanly outside Next.js async request context
  }
  if (!token) {
    const rawCookie = request.headers.get("cookie") || "";
    const m = rawCookie.match(/(?:^|;\s*)sharrifna_session=([^;]+)/);
    if (m?.[1]) token = decodeURIComponent(m[1]);
  }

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
      "SUPER_ADMIN"
    );

    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const rawPlatformRole = body?.platformRole || null;
    const rawOrgRole = body?.organizationRole || "ORGANIZER";

    if (!email || !fullName || password.length < 6) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "يرجى إدخال الاسم والبريد الإلكتروني وكلمة مرور لا تقل عن 6 أحرف"),
        { status: 400 }
      );
    }

    const validPlatformRoles = ["SUPER_ADMIN", "ADMIN", "SUPPORT", "ANALYST"];
    const safePlatformRole = validPlatformRoles.includes(rawPlatformRole) ? rawPlatformRole : null;
    const validOrgRoles = ["OWNER", "ORGANIZER", "STAFF"];
    const safeOrgRole = validOrgRoles.includes(rawOrgRole) ? rawOrgRole : "ORGANIZER";

    const passwordHash = await hashPassword(password);
    const created = await createAdminPlatformUser({
      email,
      fullName,
      passwordHash,
      platformRole: safePlatformRole as any,
      organizationRole: safeOrgRole as any,
      adminUserId: session.userId,
    });

    return NextResponse.json(createSuccessResponse(created), { status: 201 });
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    if (err.message?.includes("USER_EXISTS")) {
      return NextResponse.json(createErrorResponse("CONFLICT", "البريد الإلكتروني مسجل مسبقاً"), { status: 409 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
