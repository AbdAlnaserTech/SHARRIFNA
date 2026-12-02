import { NextResponse } from "next/server";
import { findUserByEmail, createSessionToken } from "@sharrifna/database";
import { verifyPassword } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Email and Password are required"),
        { status: 400 }
      );
    }

    const user = await findUserByEmail(email);
    if (!user || !user.passwordHash) {
      return NextResponse.json(
        createErrorResponse("UNAUTHORIZED", "Invalid email or password"),
        { status: 401 }
      );
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        createErrorResponse("UNAUTHORIZED", "Invalid email or password"),
        { status: 401 }
      );
    }

    // Default to first membership organization
    const membership = user.memberships?.[0];
    const organizationId = membership?.organizationId || "org_default";
    const role = membership?.role || "OWNER";

    const token = createSessionToken(user.id, organizationId, role, (user as any).platformRole);

    const response = NextResponse.json(
      createSuccessResponse({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          platformRole: (user as any).platformRole || null,
          role,
        },
        organization: membership?.organization
          ? {
              id: membership.organization.id,
              name: membership.organization.name,
              slug: membership.organization.slug,
              role,
            }
          : null,
      })
    );

    const isHttps = request.url.startsWith("https://") || request.headers.get("x-forwarded-proto") === "https";
    const isStrictRemoteProd = process.env.VERCEL_ENV === "production" || process.env.APP_ENV === "production";

    response.cookies.set({
      name: "sharrifna_session",
      value: token,
      httpOnly: true,
      secure: isHttps || isStrictRemoteProd,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to log in"),
      { status: 500 }
    );
  }
}
