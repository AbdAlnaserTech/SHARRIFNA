import { NextResponse } from "next/server";
import { consumeEmailVerificationToken } from "@sharrifna/database";
import { hashToken } from "@sharrifna/auth";
import { createErrorResponse, createSuccessResponse } from "@sharrifna/shared";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = typeof body?.token === "string" ? body.token.trim() : "";

    if (!token || token.length < 16) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "رمز التحقق غير صالح أو ناقص"),
        { status: 400 }
      );
    }

    const tokenHash = hashToken(token);
    const result = await consumeEmailVerificationToken(tokenHash);

    if (!result.verified) {
      const msg =
        result.reason === "EXPIRED"
          ? "انتهت صلاحية رابط التحقق، يرجى طلب رابط جديد"
          : result.reason === "ALREADY_USED"
          ? "تم استخدام رابط التحقق مسبقاً"
          : "رابط التحقق غير صحيح أو منتهي";
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", msg), { status: 400 });
    }

    return NextResponse.json(
      createSuccessResponse({
        verified: true,
        userId: result.userId,
        message: "تم تأكيد بريدك الإلكتروني بنجاح",
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "تعذر التحقق من البريد الإلكتروني"),
      { status: 500 }
    );
  }
}
