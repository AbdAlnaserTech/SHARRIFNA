import { NextResponse } from "next/server";
import { findUserByEmail } from "@sharrifna/database";
import { generateSecureToken } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Email is required"), { status: 400 });
    }

    const user = await findUserByEmail(email);
    // Even if user does not exist, return generic success to prevent email enumeration
    const resetToken = generateSecureToken(32);

    return NextResponse.json(
      createSuccessResponse({
        message: "If an account exists, a reset link has been dispatched.",
        resetTokenFoundation: process.env.NODE_ENV === "development" ? resetToken : undefined,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to process forgot password"),
      { status: 500 }
    );
  }
}
