import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { createContactInquiry, getSession } from "@sharrifna/database";
import {
  RateLimiter,
  ResendEmailProvider,
  createErrorResponse,
  createSuccessResponse,
  resolveSessionToken,
} from "@sharrifna/shared";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "الاسم الكامل مطلوب").max(120),
  email: z.string().trim().email("يرجى إدخال بريد إلكتروني صحيح").max(160),
  phone: z.string().trim().max(32).optional().nullable(),
  sector: z.string().trim().max(60).optional(),
  subject: z.string().trim().min(3, "موضوع الاستفسار مطلوب").max(200),
  message: z.string().trim().min(10, "يرجى كتابة تفاصيل الرسالة (10 أحرف على الأقل)").max(4000),
  planCode: z.string().trim().max(64).optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "anonymous";

    try {
      const limiter = new RateLimiter();
      const limitCheck = await limiter.check(`contact:${ip}`, "PUBLIC");
      if (!limitCheck.allowed) {
        return NextResponse.json(
          createErrorResponse("RATE_LIMIT_EXCEEDED", "تم إرسال عدة طلبات متتالية، يرجى الانتظار قليلاً ثم المحاولة."),
          { status: 429 }
        );
      }
    } catch {
      // Allow non-blocking rate check in unit/offline environments
    }

    const raw = await request.json().catch(() => null);
    const parsed = ContactSchema.safeParse(raw);
    if (!parsed.success) {
      const details = parsed.error.issues.map((i) => ({
        field: i.path.join("."),
        issue: i.message,
      }));
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", parsed.error.issues[0]?.message || "بيانات النموذج غير مكتملة", details),
        { status: 400 }
      );
    }

    const token = await resolveSessionToken(request, cookies);
    const session = token ? getSession(token) : null;

    const data = parsed.data;
    const isEnterprise =
      data.planCode === "CIRCLE_ENTERPRISE" ||
      data.planCode === "B2B_ENTERPRISE" ||
      data.subject.includes("Enterprise");

    const inquiry = await createContactInquiry({
      kind: isEnterprise ? "ENTERPRISE_QUOTE" : "GENERAL",
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      sector: data.sector || "PRIVATE_SOCIAL",
      subject: data.subject,
      message: data.message,
      planCode: data.planCode || null,
      organizationId: session?.organizationId || null,
      userId: session?.userId || null,
    });

    let emailDispatched = false;
    if (process.env.RESEND_API_KEY) {
      try {
        const mailer = new ResendEmailProvider();
        const notifyTo =
          process.env.SUPPORT_EMAIL ||
          process.env.ADMIN_NOTIFICATION_EMAIL ||
          "support@invailix.com";

        await mailer.sendMessage({
          destination: notifyTo,
          channel: "EMAIL",
          recipientName: "INVAILIX Commercial Team",
          subject: `[${inquiry.kind}] ${inquiry.subject} — ${inquiry.name}`,
          content: `<div dir="rtl" style="font-family:sans-serif;padding:20px;line-height:1.7;">
            <h2>طلب تواصل جديد — ${inquiry.id}</h2>
            <p><strong>النوع:</strong> ${inquiry.kind}</p>
            <p><strong>الاسم:</strong> ${inquiry.name}</p>
            <p><strong>البريد:</strong> ${inquiry.email}</p>
            <p><strong>الجوال:</strong> ${inquiry.phone || "-"}</p>
            <p><strong>القطاع:</strong> ${inquiry.sector}</p>
            <p><strong>الباقة:</strong> ${inquiry.planCode || "-"}</p>
            <hr />
            <p>${inquiry.message.replace(/\n/g, "<br/>")}</p>
          </div>`,
          campaignId: "contact_inquiry_admin",
          recipientId: inquiry.id,
        });

        await mailer.sendMessage({
          destination: inquiry.email,
          channel: "EMAIL",
          recipientName: inquiry.name,
          subject: `تم استلام طلبك (${inquiry.id}) — إنفايليكس INVAILIX`,
          content: `<div dir="rtl" style="font-family:sans-serif;padding:20px;line-height:1.7;">
            <h2>شكراً لتواصلك مع INVAILIX</h2>
            <p>مرحباً ${inquiry.name}،</p>
            <p>تم استلام طلبك برقم مرجعي <strong>${inquiry.id}</strong>، وسيتواصل معك فريق المبيعات والعمليات قريباً.</p>
          </div>`,
          campaignId: "contact_inquiry_receipt",
          recipientId: inquiry.id,
        });

        emailDispatched = true;
      } catch {
        // Inquiry is durably saved even if external mailer fails
      }
    }

    return NextResponse.json(
      createSuccessResponse({
        inquiry,
        emailDispatched,
      }),
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "تعذر إرسال الطلب، يرجى المحاولة مجدداً"),
      { status: 500 }
    );
  }
}
