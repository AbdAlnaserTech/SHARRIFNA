import { NextResponse } from "next/server";
import { findUserByEmail, createPasswordResetToken } from "@sharrifna/database";
import { generateSecureToken, hashToken } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse, ResendEmailProvider } from "@sharrifna/shared";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Valid email address is required"),
        { status: 400 }
      );
    }

    const user = await findUserByEmail(email);

    const isStrictProduction =
      process.env.VERCEL_ENV === "production" || process.env.APP_ENV === "production";
    const isSandboxOrDev =
      !isStrictProduction &&
      (process.env.NODE_ENV !== "production" ||
        process.env.APP_ENV === "local_demo" ||
        process.env.APP_ENV === "staging" ||
        process.env.ALLOW_SANDBOX_CHECKOUT === "true");

    let sandboxResetPreviewUrl: string | undefined;

    if (user && !user.deletedAt) {
      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

      await createPasswordResetToken(user.id, tokenHash, expiresAt);

      const reqOrigin = (() => {
        try {
          return new URL(request.url).origin;
        } catch {
          return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        }
      })();
      const resetPath = `/reset-password?token=${rawToken}`;
      const resetUrl = `${reqOrigin}${resetPath}`;

      const hasResendKey = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_PROVIDER === "RESEND");
      if (hasResendKey) {
        const mailer = new ResendEmailProvider();
        await mailer.sendMessage({
          destination: user.email,
          channel: "EMAIL",
          recipientName: user.fullName || user.email,
          subject: "إعادة تعيين كلمة المرور | INVAILIX Password Reset",
          content: `<div dir="rtl" style="font-family:sans-serif;padding:24px;color:#111827;">
            <h2>استعادة كلمة المرور — INVAILIX</h2>
            <p>مرحباً ${user.fullName || ""}, تم طلب إعادة تعيين كلمة المرور لحسابك.</p>
            <p><a href="${resetUrl}" style="display:inline-block;padding:12px 20px;background:#065F46;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">تعيين كلمة مرور جديدة</a></p>
            <p style="font-size:12px;color:#6B7280;">تنتهي صلاحية الرابط خلال ساعة واحدة.</p>
          </div>`,
          campaignId: "password_reset",
          recipientId: user.id,
        });
      } else {
        console.info(`[EMAIL MOCK] Password reset dispatched for ${user.email}: ${resetUrl}`);
        if (isSandboxOrDev) {
          sandboxResetPreviewUrl = resetPath;
        }
      }
    }

    return NextResponse.json(
      createSuccessResponse({
        message: "If an account exists with this email, password reset instructions have been dispatched.",
        sandboxMode: isSandboxOrDev,
        sandboxResetPreviewUrl,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to process forgot password"),
      { status: 500 }
    );
  }
}
