import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  getEventById,
  getOrderByReference,
  getSession,
  getSubscriptionInvoiceByReference,
} from "@sharrifna/database";
import {
  MoyasarPaymentProvider,
  createErrorResponse,
  createSuccessResponse,
  resolveSessionToken,
} from "@sharrifna/shared";

const CreateMoyasarCheckoutSchema = z.object({
  kind: z.enum(["SUBSCRIPTION_INVOICE", "TICKET_ORDER"]),
  reference: z.string().min(4),
  returnUrl: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const raw = await request.json().catch(() => null);
    const parsed = CreateMoyasarCheckoutSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "معرف الفاتورة أو الطلب غير صالح"),
        { status: 400 }
      );
    }

    const secretKey =
      process.env.MOYASAR_SECRET_KEY || process.env.MOYASAR_API_KEY || "";
    if (!secretKey) {
      return NextResponse.json(
        createErrorResponse(
          "SERVICE_UNAVAILABLE",
          "بوابة الدفع الإلكتروني مُيسّر (Moyasar) قيد انتظار تفعيل مفاتيح التاجر الحية."
        ),
        { status: 503 }
      );
    }

    const origin = (() => {
      try {
        return new URL(request.url).origin;
      } catch {
        return process.env.NEXT_PUBLIC_APP_URL || "https://invailix.vercel.app";
      }
    })();

    const { kind, reference, returnUrl } = parsed.data;
    const moyasar = new MoyasarPaymentProvider({ apiKey: secretKey });

    if (kind === "SUBSCRIPTION_INVOICE") {
      const token = await resolveSessionToken(request, cookies);
      const session = token ? getSession(token) : null;
      if (!session) {
        return NextResponse.json(
          createErrorResponse("UNAUTHORIZED", "يجب تسجيل الدخول لإتمام الدفع"),
          { status: 401 }
        );
      }

      const invoice = await getSubscriptionInvoiceByReference(reference);
      if (!invoice) {
        return NextResponse.json(
          createErrorResponse("NOT_FOUND", "الفاتورة غير موجودة"),
          { status: 404 }
        );
      }

      if (
        invoice.organizationId !== session.organizationId &&
        (session as any).platformRole !== "SUPER_ADMIN"
      ) {
        return NextResponse.json(
          createErrorResponse("FORBIDDEN", "غير مصرح بالوصول إلى هذه الفاتورة"),
          { status: 403 }
        );
      }

      if (invoice.status === "SUCCEEDED" || invoice.status === "PAID") {
        return NextResponse.json(
          createSuccessResponse({
            alreadyPaid: true,
            checkoutUrl: `${origin}/checkout?invoice=${encodeURIComponent(reference)}&status=paid`,
          })
        );
      }

      const callbackUrl =
        returnUrl && returnUrl.startsWith("http")
          ? returnUrl
          : `${origin}/checkout?invoice=${encodeURIComponent(reference)}&status=callback`;

      const intent = await moyasar.createPaymentIntent({
        orderId: invoice.invoiceReference,
        eventId: invoice.organizationId,
        amountCents: invoice.totalMinor,
        currency: invoice.currency || "SAR",
        buyerName: invoice.organization?.name || "INVAILIX Customer",
        buyerEmail: "billing@invailix.com",
        metadata: {
          kind: "SUBSCRIPTION_INVOICE",
          invoiceReference: invoice.invoiceReference,
          organizationId: invoice.organizationId,
          planId: invoice.planId,
          returnUrl: callbackUrl,
        },
      });

      return NextResponse.json(
        createSuccessResponse({
          provider: "MOYASAR",
          reference: invoice.invoiceReference,
          transactionId: intent.transactionId,
          checkoutUrl: intent.checkoutUrl,
        })
      );
    }

    // TICKET_ORDER
    const order = await getOrderByReference(reference);
    if (!order) {
      return NextResponse.json(
        createErrorResponse("NOT_FOUND", "طلب التذاكر غير موجود"),
        { status: 404 }
      );
    }

    if (order.status === "PAID") {
      return NextResponse.json(
        createSuccessResponse({
          alreadyPaid: true,
          checkoutUrl: returnUrl || origin,
        })
      );
    }

    const event = order.eventId ? await getEventById(order.eventId) : null;
    const eventSlug = event?.slug ? `/e/${event.slug}` : "";
    const callbackUrl =
      returnUrl && returnUrl.startsWith("http")
        ? returnUrl
        : `${origin}${eventSlug}?order=${encodeURIComponent(order.publicReference)}&status=callback`;

    const intent = await moyasar.createPaymentIntent({
      orderId: order.publicReference,
      eventId: order.eventId,
      amountCents: order.totalMinor,
      currency: order.currency || "SAR",
      buyerName: order.buyerName || "Guest",
      buyerEmail: order.buyerEmail || "guest@invailix.com",
      metadata: {
        kind: "TICKET_ORDER",
        orderReference: order.publicReference,
        eventId: order.eventId,
        returnUrl: callbackUrl,
      },
    });

    return NextResponse.json(
      createSuccessResponse({
        provider: "MOYASAR",
        reference: order.publicReference,
        transactionId: intent.transactionId,
        checkoutUrl: intent.checkoutUrl,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse(
        "INTERNAL_SERVER_ERROR",
        err?.message || "تعذر إنشاء رابط الدفع الإلكتروني عبر مُيسّر"
      ),
      { status: 500 }
    );
  }
}
