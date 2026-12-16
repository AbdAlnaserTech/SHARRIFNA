import { NextResponse } from "next/server";
import { createUser, findUserByEmail, createOrganization, createSessionToken } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, fullName, password, organizationName, phoneNumber } = body;

    if (!email || !fullName || !password) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Email, Full Name, and Password are required"),
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Password must be at least 8 characters"),
        { status: 400 }
      );
    }

    // Check duplicate
    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        createErrorResponse("CONFLICT", "An account with this email already exists"),
        { status: 409 }
      );
    }

    // Create user
    const user = await createUser({
      email,
      fullName,
      password,
      phoneNumber,
    });

    // Create organization
    const org = await createOrganization({
      name: organizationName || `${fullName}'s Organization`,
      userId: user.id,
    });

    // Create session
    const token = createSessionToken(user.id, org.id, "OWNER", (user as any).platformRole);

    const response = NextResponse.json(
      createSuccessResponse({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
        },
        organization: {
          id: org.id,
          name: org.name,
          slug: org.slug,
          role: "OWNER",
        },
      }),
      { status: 201 }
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
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create account"),
      { status: 500 }
    );
  }
}
