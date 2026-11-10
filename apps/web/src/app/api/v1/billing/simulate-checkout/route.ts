import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, processSubscriptionPaymentSuccess, processSubscriptionPaymentFailure } from "@sharrifna/database";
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

  const body = await request.json();
  if (!body.invoiceReference) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "invoiceReference is required"), { status: 400 });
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
      const result = await processSubscriptionPaymentFailure({
        invoiceReference: body.invoiceReference,
        reason: body.failureReason || "Simulated payment rejection",
      });
      return NextResponse.json(createSuccessResponse({ invoice: result, status: "FAILED" }));
    }
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
  }
}
