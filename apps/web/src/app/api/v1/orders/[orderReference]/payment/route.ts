import { NextResponse } from "next/server";
import {
  getOrderByReference,
  processVerifiedPaymentSuccess,
  processPaymentFailure,
  processPaymentRefund,
  confirmSeatBooking,
} from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse, MoyasarPaymentProvider } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ orderReference: string }>;
}

/**
 * Multi-layer security guard: Strictly confines simulated sandbox payments
 * to verified local developer / owner demo environments. Fails closed on any
 * cloud infrastructure, external network host, staging or production environment.
 * Does not trust client-supplied Host headers as authorization proof.
 */
function isSecureLocalDemoSandboxPermitted(request: Request): { permitted: boolean; reason?: string } {
  const isTest = process.env.NODE_ENV === "test";

  // 1. Cloud platform indicators: FAIL CLOSED
  const cloudIndicators = [
    "VERCEL",
    "VERCEL_ENV",
    "AWS_EXECUTION_ENV",
    "AWS_LAMBDA_FUNCTION_NAME",
    "FLY_APP_NAME",
    "RAILWAY_ENVIRONMENT_NAME",
    "HEROKU_APP_NAME",
    "KUBERNETES_SERVICE_HOST",
    "RENDER_SERVICE_ID",
    "NETLIFY",
  ];
  for (const envKey of cloudIndicators) {
    if (process.env[envKey]) {
      return {
        permitted: false,
        reason: `Cloud provider environment detected (${envKey}). Simulated sandbox checkout is permanently disabled.`,
      };
    }
  }

  // 2. Production / Staging deployment guard: FAIL CLOSED when APP_ENV=production or staging
  const appEnv = (process.env.APP_ENV || "").trim().toLowerCase();
  if (appEnv === "production" || appEnv === "staging") {
    return {
      permitted: false,
      reason: "Simulated sandbox checkout is strictly prohibited when APP_ENV=production or staging.",
    };
  }

  // 3. Positive Whitelist for APP_ENV: Unset or unauthorized APP_ENV FAILS CLOSED
  // Prevents accidental exposure on VPS without cloud flags
  if (!isTest && appEnv !== "development" && appEnv !== "local_demo") {
    return {
      permitted: false,
      reason: "Simulated sandbox checkout requires APP_ENV to be explicitly set to 'development' or 'local_demo'. Unset or invalid APP_ENV fails closed.",
    };
  }

  // 4. Public deployment URL guard: FAIL CLOSED if configured with a public URL (e.g. VPS or domain)
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "").toLowerCase();
  if (appUrl) {
    const isLocalAppUrl =
      appUrl.includes("localhost") ||
      appUrl.includes("127.0.0.1") ||
      appUrl.includes("::1");
    if (!isLocalAppUrl) {
      return {
        permitted: false,
        reason: "Public application URL detected in configuration. Simulated sandbox checkout is disabled on public deployments.",
      };
    }
  }

  // 5. Remote Client IP / Proxy Header Inspection: FAIL CLOSED if request originated from external internet
  const cfConnectingIp = request.headers.get("cf-connecting-ip") || "";
  const realIp = request.headers.get("x-real-ip") || "";
  const forwardedFor = request.headers.get("x-forwarded-for") || "";

  const isLoopbackIp = (ip: string) => {
    const parts = ip.trim().split(":");
    const clean = (parts[0] || "").toLowerCase();
    return clean === "127.0.0.1" || clean === "::1" || clean === "localhost" || clean === "";
  };

  if (cfConnectingIp) {
    return {
      permitted: false,
      reason: "External proxy header (cf-connecting-ip) detected. Sandbox checkout is prohibited over public internet.",
    };
  }

  if (realIp && !isLoopbackIp(realIp)) {
    return {
      permitted: false,
      reason: `External client IP '${realIp}' detected via X-Real-IP. Sandbox checkout is restricted to loopback.`,
    };
  }

  if (forwardedFor) {
    const ips = forwardedFor.split(",").map((s) => s.trim());
    for (const ip of ips) {
      if (!isLoopbackIp(ip)) {
        return {
          permitted: false,
          reason: `External client IP '${ip}' detected in X-Forwarded-For chain. Sandbox checkout is prohibited.`,
        };
      }
    }
  }

  // 6. Request Host header verification: must be strictly local loopback
  const forwardedHost = request.headers.get("x-forwarded-host") || "";
  const rawHost = request.headers.get("host") || "";
  const candidateHost = ((forwardedHost || rawHost).split(":")[0] || "").toLowerCase();

  const isLoopback =
    candidateHost === "localhost" ||
    candidateHost === "127.0.0.1" ||
    candidateHost === "::1" ||
    candidateHost === "[::1]";

  if (!isLoopback) {
    return {
      permitted: false,
      reason: `Sandbox checkout is restricted to loopback (localhost). Host was: '${candidateHost}'.`,
    };
  }

  // 7. Explicit authorization flag: ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT must be true
  // Legacy ALLOW_SANDBOX_CHECKOUT alone CANNOT enable it on deployments
  const hasLocalDemoFlag =
    process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT === "true" ||
    (isTest && process.env.ALLOW_SANDBOX_CHECKOUT === "true");

  if (!hasLocalDemoFlag) {
    return {
      permitted: false,
      reason: "ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT configuration flag is not enabled.",
    };
  }

  // 8. Production mode guard: If NODE_ENV is production, strictly require APP_ENV='local_demo' or 'development'
  if (
    process.env.NODE_ENV === "production" &&
    !isTest &&
    appEnv !== "local_demo" &&
    appEnv !== "development"
  ) {
    return {
      permitted: false,
      reason: "Production mode requires APP_ENV='local_demo' or 'development' to run simulated sandbox payments.",
    };
  }

  return { permitted: true };
}

export async function GET(request: Request, { params }: RouteParams) {
  const { orderReference } = await params;
  const order = await getOrderByReference(orderReference);

  if (!order) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Order not found"), { status: 404 });
  }

  // Public safe order view (do not leak internal IDs or organization secrets)
  const publicOrder = {
    publicReference: order.publicReference,
    status: order.status,
    currency: order.currency,
    subtotalMinor: order.subtotalMinor,
    platformFeeMinor: order.platformFeeMinor,
    gatewayFeeMinor: order.gatewayFeeMinor,
    totalMinor: order.totalMinor,
    buyerName: order.buyerName,
    buyerEmail: order.buyerEmail,
    buyerMobile: order.buyerMobile,
    expiresAt: order.expiresAt,
    paidAt: order.paidAt,
    items: order.items,
    event: {
      name: order.event?.name,
      slug: order.event?.slug,
      startDateTime: order.event?.startDateTime,
      venueName: order.event?.venueName,
      brand: order.event?.brand,
    },
    tickets: order.tickets?.map((t: any) => ({
      id: t.id,
      publicReference: t.publicReference,
      holderName: t.holderName,
      status: t.status,
      issuedAt: t.issuedAt,
    })),
  };

  return NextResponse.json(createSuccessResponse(publicOrder));
}

export async function POST(request: Request, { params }: RouteParams) {
  const { orderReference } = await params;
  const order = await getOrderByReference(orderReference);

  if (!order) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Order not found"), { status: 404 });
  }

  try {
    const body = await request.json().catch(() => ({}));

    if (order.status === "PAID") {
      // Local Sandbox Refund Simulation (strictly loopback/sandbox-gated)
      if (body.action === "REFUND" || body.simulateRefund === true) {
        const sandboxCheck = isSecureLocalDemoSandboxPermitted(request);
        if (sandboxCheck.permitted) {
          await processPaymentRefund({
            orderId: order.id,
            refundAmountMinor: order.totalMinor,
            reason: "Simulated local sandbox refund",
          });
          return NextResponse.json(
            createSuccessResponse({
              order: { ...order, status: "REFUNDED" },
              status: "REFUNDED",
              isSimulation: true,
              message: "Order refunded successfully in sandbox",
            })
          );
        }
      }
      return NextResponse.json(createSuccessResponse({ order, message: "Order is already paid" }));
    }

    if (order.status === "EXPIRED" || new Date() > new Date(order.expiresAt)) {
      return NextResponse.json(
        createErrorResponse("CONFLICT", "Order reservation has expired"),
        { status: 409 }
      );
    }

    const shouldSimulateFailure = body.simulateFailure === true;

    if (shouldSimulateFailure) {
      await processPaymentFailure({
        orderId: order.id,
        provider: "MOYASAR",
        providerReference: `fail_${Date.now()}`,
        errorMessage: "Simulated payment failure or card declined",
      });
      return NextResponse.json(createErrorResponse("PAYMENT_FAILED", "Payment was declined by provider"), {
        status: 402,
      });
    }

    const isMoyasarConfigured = Boolean(
      process.env.MOYASAR_API_KEY ||
      (process.env.PAYMENT_PROVIDER === "MOYASAR" && process.env.PAYMENT_API_KEY)
    );

    // Live Moyasar Payment Gateway Session Initiation
    if (isMoyasarConfigured) {
      try {
        const moyasar = new MoyasarPaymentProvider();
        const intent = await moyasar.createPaymentIntent({
          orderId: order.publicReference,
          eventId: order.eventId,
          amountCents: order.totalMinor,
          currency: order.currency,
          buyerEmail: order.buyerEmail,
          buyerName: order.buyerName,
          metadata: {
            orderId: order.id,
            orderReference: order.publicReference,
            returnUrl: body.returnUrl || `${process.env.NEXT_PUBLIC_APP_URL || "https://sharrifna.vercel.app"}/orders/${order.publicReference}`,
          },
        });

        return NextResponse.json(
          createSuccessResponse({
            order,
            checkoutUrl: intent.checkoutUrl,
            transactionId: intent.transactionId,
            status: intent.status,
          })
        );
      } catch (moyasarErr: any) {
        return NextResponse.json(
          createErrorResponse("PAYMENT_FAILED", `Moyasar session initiation failed: ${moyasarErr.message}`),
          { status: 502 }
        );
      }
    }

    // Check sandbox permission using multi-layered security boundary
    const sandboxCheck = isSecureLocalDemoSandboxPermitted(request);

    if (!sandboxCheck.permitted) {
      return NextResponse.json(
        createErrorResponse(
          "FORBIDDEN",
          `Sandbox payment processing is disabled. ${sandboxCheck.reason || "Production mode requires live Moyasar gateway credentials."}`
        ),
        { status: 403 }
      );
    }

    // Process sandbox/test payment success (strictly isolated to local demo)
    // Server-authoritative: seats are atomically bound inside the payment transaction
    const result = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "SANDBOX_SIMULATED_GATEWAY",
      providerReference: `sandbox_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      amountMinor: order.totalMinor,
      currency: order.currency,
      seatIds: Array.isArray(body.seatIds) ? body.seatIds : undefined,
      holdToken: typeof body.holdToken === "string" ? body.holdToken : undefined,
    });

    return NextResponse.json(
      createSuccessResponse({
        order: result.order,
        tickets: result.tickets,
        isSimulation: true,
        simulationNotice: "LOCAL OWNER DEMO ONLY — Simulated Sandbox Transaction",
      }),
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to process payment"),
      { status: 500 }
    );
  }
}
