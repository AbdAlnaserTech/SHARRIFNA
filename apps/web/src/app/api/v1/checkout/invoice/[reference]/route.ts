import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getPlatformTaxProfile,
  getSession,
  getSubscriptionInvoiceByReference,
  processSubscriptionPaymentSuccess,
  processSubscriptionPaymentFailure,
} from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse, buildZatcaTlvQrBase64 } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ reference: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { reference } = await params;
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
    let invoice = await getSubscriptionInvoiceByReference(reference);

    if (!invoice) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Invoice not found"), { status: 404 });
    }

    // Tenant authorization check: strictly verify the invoice belongs to the caller's organization
    if (invoice.organizationId !== session.organizationId && (session as any).platformRole !== "SUPER_ADMIN") {
      return NextResponse.json(createErrorResponse("FORBIDDEN", "Access denied: Invoice does not belong to your organization"), { status: 403 });
    }

    // If invoice is still PENDING and external payment verification is requested (e.g. from Moyasar redirect callback)
    const { searchParams } = new URL(request.url);
    const paymentId = searchParams.get("payment_id") || searchParams.get("id");

    if (invoice.status === "PENDING" && paymentId) {
      const apiKey = process.env.MOYASAR_SECRET_KEY || process.env.MOYASAR_API_KEY;
      if (apiKey) {
        try {
          const basicAuth = Buffer.from(`${apiKey}:`).toString("base64");
          const moyasarBase = process.env.MOYASAR_BASE_URL || "https://api.moyasar.com/v1";
          const moyasarRes = await fetch(`${moyasarBase}/payments/${paymentId}`, {
            headers: { Authorization: `Basic ${basicAuth}` },
          });
          if (moyasarRes.ok) {
            const payData = await moyasarRes.json();
            const moyasarStatus = (payData?.status || "").toLowerCase();
            if (moyasarStatus === "paid" && payData.amount === invoice.totalMinor) {
              const successResult = await processSubscriptionPaymentSuccess({
                invoiceReference: reference,
                provider: "MOYASAR",
                providerPaymentId: paymentId,
                adminUserId: session.userId,
              });
              invoice = successResult.invoice;
            } else if (moyasarStatus === "failed") {
              invoice = await processSubscriptionPaymentFailure({
                invoiceReference: reference,
                reason: payData.source?.message || "Payment declined by Moyasar",
              });
            }
          }
        } catch (mErr) {
          console.error("Failed to verify authoritative payment with Moyasar gateway:", mErr);
        }
      }
    }

    const taxProfile = await getPlatformTaxProfile().catch(() => null);
    const hasInvoiceVat = (invoice.vatMinor || 0) > 0;
    const resolvedTaxProfile = taxProfile
      ? {
          ...taxProfile,
          appliedOnInvoice: hasInvoiceVat,
          appliedVatPercent: hasInvoiceVat ? taxProfile.vatRatePercent : 0,
        }
      : {
          vatRegistered: hasInvoiceVat,
          vatRatePercent: hasInvoiceVat ? 15 : 0,
          taxNumber: null,
          appliedOnInvoice: hasInvoiceVat,
          appliedVatPercent: hasInvoiceVat ? 15 : 0,
          vatIncludedNoticeAr: "الأسعار شاملة ضريبة القيمة المضافة",
          vatIncludedNoticeEn: "Prices include 15% VAT",
        };

    const zatcaQrBase64 = resolvedTaxProfile.vatRegistered
      ? buildZatcaTlvQrBase64({
          sellerName: "INVAILIX | إنفايليكس",
          vatNumber: resolvedTaxProfile.taxNumber || "000000000000000",
          timestampIso: (invoice.paidAt || invoice.createdAt || new Date()).toISOString(),
          totalWithVat: ((invoice.totalMinor || 0) / 100).toFixed(2),
          vatTotal: ((invoice.vatMinor || 0) / 100).toFixed(2),
        })
      : null;

    return NextResponse.json(
      createSuccessResponse({
        id: invoice.id,
        invoiceReference: invoice.invoiceReference,
        status: invoice.status,
        billingCycle: invoice.billingCycle,
        subtotalMinor: invoice.subtotalMinor,
        vatMinor: invoice.vatMinor,
        totalMinor: invoice.totalMinor,
        currency: invoice.currency || "SAR",
        paidAt: invoice.paidAt,
        zatcaQrBase64,
        taxProfile: resolvedTaxProfile,
        plan: invoice.plan
          ? {
              id: invoice.plan.id,
              code: invoice.plan.code,
              name: invoice.plan.name,
              description: invoice.plan.description,
            }
          : null,
      })
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", err.message), { status: 500 });
  }
}
