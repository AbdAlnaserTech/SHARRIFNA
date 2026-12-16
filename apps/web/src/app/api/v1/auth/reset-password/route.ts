import { NextResponse } from "next/server";
import {
  findValidPasswordResetToken,
  consumePasswordResetTokenAndUpdatePassword,
} from "@sharrifna/database";
import { hashToken, hashPassword, verifyTokenFormat } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const token = url.searchParams.get("token")?.trim() || "";

    if (!token || !verifyTokenFormat(token)) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid or malformed password reset token"),
        { status: 400 }
      );
    }

    const tokenHash = hashToken(token);
    const valid = await findValidPasswordResetToken(tokenHash);
    if (!valid) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "This reset link is invalid or has expired"),
        { status: 400 }
      );
    }

    return NextResponse.json(
      createSuccessResponse({
        valid: true,
        emailMasked: maskEmail(valid.email),
        expiresAt: valid.expiresAt,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to validate reset token"),
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
    const confirmPassword =
      typeof body?.confirmPassword === "string" ? body.confirmPassword : newPassword;

    if (!token || !verifyTokenFormat(token)) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid or malformed password reset token"),
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Password must be at least 8 characters long"),
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Passwords do not match"),
        { status: 400 }
      );
    }

    const tokenHash = hashToken(token);
    const newPasswordHash = await hashPassword(newPassword);
    const consumed = await consumePasswordResetTokenAndUpdatePassword(tokenHash, newPasswordHash);

    if (!consumed.success) {
      return NextResponse.json(
        createErrorResponse(
          "VALIDATION_ERROR",
          consumed.reason === "TOKEN_ALREADY_USED"
            ? "This reset link has already been used"
            : "This reset link is invalid or has expired"
        ),
        { status: 400 }
      );
    }

    return NextResponse.json(
      createSuccessResponse({
        reset: true,
        message: "Password updated successfully. You can now sign in with your new password.",
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to reset password"),
      { status: 500 }
    );
  }
}
