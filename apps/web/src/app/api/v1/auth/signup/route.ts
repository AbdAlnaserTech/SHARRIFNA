import { NextResponse } from "next/server";
import { createUser, findUserByEmail, createOrganization, createSessionToken, createEmailVerificationToken } from "@sharrifna/database";
import { generateSecureToken, hashToken } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse, ResendEmailProvider } from "@sharrifna/shared";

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

    // Issue Email Verification Token & dispatch welcome link when Resend is configured
    let emailVerificationSent = false;
    try {
      const rawVerifyToken = generateSecureToken(32);
      const tokenHash = hashToken(rawVerifyToken);
      const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
      await createEmailVerificationToken(user.id, tokenHash, expiresAt);

      if (process.env.RESEND_API_KEY) {
        const origin = (() => {
          try {
            return new URL(request.url).origin;
          } catch {
            return process.env.NEXT_PUBLIC_APP_URL || "https://invailix.vercel.app";
          }
        })();
        const verifyUrl = `${origin}/verify-email?token=${rawVerifyToken}`;
        const mailer = new ResendEmailProvider();
        await mailer.sendMessage({
          destination: user.email,
          channel: "EMAIL",
          recipientName: user.fullName,
          subject: "تأكيد بريدك الإلكتروني — INVAILIX",
          content: `<div dir="rtl" style="font-family:sans-serif;padding:24px;color:#111827;">
            <h2>أهلاً بك في إنفايليكس — INVAILIX</h2>
            <p>مرحباً ${user.fullName}، لتفعيل التحقق الكامل من بريدك الإلكتروني يرجى الضغط على الرابط التالي:</p>
            <p><a href="${verifyUrl}" style="display:inline-block;padding:12px 20px;background:#BC9368;color:#0C0A0A;text-decoration:none;border-radius:8px;font-weight:bold;">تأكيد البريد الإلكتروني</a></p>
            <p style="font-size:12px;color:#6B7280;">تنتهي صلاحية الرابط خلال 48 ساعة.</p>
          </div>`,
          campaignId: "email_verification",
          recipientId: user.id,
        });
        emailVerificationSent = true;
      }
    } catch {
      // Non-blocking verification email generation
    }

    const response = NextResponse.json(
      createSuccessResponse({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          isVerified: false,
        },
        organization: {
          id: org.id,
          name: org.name,
          slug: org.slug,
          role: "OWNER",
        },
        emailVerificationSent,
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
