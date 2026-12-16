import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getSubscriptionInvoiceByReference,
  processSubscriptionPaymentSuccess,
  processSubscriptionPaymentFailure,
} from "@sharrifna/database";
import { requireOrganizationRole } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  // 1. Strict Fail-Closed Production Guard: Simulation is permanently prohibited in production,
  // even if test or mock environment variables are present. Zero exceptions.
  const isProduction =
    process.env.VERCEL_ENV === "production" ||
    process.env.APP_ENV === "production";

  if (isProduction) {
    return NextResponse.json(
      createErrorResponse(
        "FORBIDDEN",
        "SIMULATION_PROHIBITED: Payment simulation is permanently disabled in production environments. Authoritative payment verification required."
      ),
      { status: 403 }
    );
  }

  // 2. Allow simulation ONLY in designated, isolated test/staging/development environments.
  const isAllowedTestEnvironment =
    process.env.ENABLE_PHASE_C_TEST_MOCK === "true" ||
    process.env.APP_ENV === "development" ||
    process.env.APP_ENV === "staging" ||
    process.env.APP_ENV === "local_demo" ||
    process.env.APP_ENV === "test" ||
    process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT === "true" ||
    process.env.ALLOW_SANDBOX_CHECKOUT === "true" ||
    process.env.NODE_ENV === "test";

  if (!isAllowedTestEnvironment) {
    return NextResponse.json(
      createErrorResponse(
        "FORBIDDEN",
        "SIMULATION_DISABLED: Payment simulation is only permitted in designated test/staging environments with isolated test data."
      ),
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => ({}));
  if (!body.invoiceReference) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "invoiceReference is required"), { status: 400 });
  }

  // 3. Server-side Invoice Lookup & Multi-tenant Ownership Verification
  const invoice = await getSubscriptionInvoiceByReference(body.invoiceReference);
  if (!invoice) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invoice not found or invalid reference"),
      { status: 404 }
    );
  }

  // Tenant Boundary Check: Ensure invoice belongs to the authenticated user's organization
  if (invoice.organizationId !== session.organizationId && (session as any).platformRole !== "SUPER_ADMIN") {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "Access denied: Invoice does not belong to your organization"),
      { status: 403 }
    );
  }

  // RBAC Permission Check: Ensure user has ORGANIZER role (or SUPER_ADMIN)
  if ((session as any).platformRole !== "SUPER_ADMIN") {
    try {
      requireOrganizationRole(
        {
          user: { id: session.userId, email: "", fullName: "", isVerified: true },
          organizationId: session.organizationId,
          role: session.role as any,
        },
        "ORGANIZER"
      );
    } catch {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", "Insufficient permissions: Only organization owners can execute billing operations"),
        { status: 403 }
      );
    }
  }

  const outcome = body.outcome || "SUCCEEDED";

  try {
    if (outcome === "SUCCEEDED") {
      const result = await processSubscriptionPaymentSuccess({
        invoiceReference: body.invoiceReference,
        provider: "MOCK",
        providerPaymentId: `sim_pay_${Date.now()}`,
        adminUserId: session.userId,
      });
      return NextResponse.json(createSuccessResponse(result));
    } else {
      const failureReason =
        body.failureReason ||
        (outcome === "CANCELLED" ? "Payment cancelled by customer" : "Simulated payment rejection");
      const result = await processSubscriptionPaymentFailure({
        invoiceReference: body.invoiceReference,
        reason: failureReason,
      });
      return NextResponse.json(
        createSuccessResponse({
          invoice: result,
          status: outcome === "CANCELLED" ? "CANCELLED" : "FAILED",
          reason: failureReason,
        })
      );
    }
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
  }
}
