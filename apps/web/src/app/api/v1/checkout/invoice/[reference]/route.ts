import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, prisma, checkDatabaseConnection, memoryStore, getPlanById, getPlanByCode } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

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
    const connected = await checkDatabaseConnection();
    let invoice: any = null;

    if (connected) {
      invoice = await (prisma as any).subscriptionInvoice.findUnique({
        where: { invoiceReference: reference },
        include: { plan: { include: { entitlements: true } } },
      });
    } else {
      invoice = Array.from(memoryStore.subscriptionInvoices.values()).find(
        (inv) => inv.invoiceReference === reference || inv.id === reference
      );
      if (invoice && !invoice.plan) {
        invoice.plan = (await getPlanById(invoice.planId)) || (await getPlanByCode(invoice.planId));
      }
    }

    if (!invoice) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Invoice not found"), { status: 404 });
    }

    // Tenant authorization check
    if (invoice.organizationId !== session.organizationId && (session as any).platformRole !== "SUPER_ADMIN") {
      return NextResponse.json(createErrorResponse("FORBIDDEN", "Access denied"), { status: 403 });
    }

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
