import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { globalRateLimiter, RateLimitCategory } from "@sharrifna/shared/src/rate-limit";
import { logger } from "@sharrifna/shared/src/logger";

// Explicit trusted origins for CORS
const ALLOWED_ORIGINS = new Set([
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  "http://localhost:3000",
  "https://sharrifna.sa",
  "https://www.sharrifna.sa",
  "https://staging.sharrifna.com",
  "https://www.staging.sharrifna.com",
  "https://sharrifna.vercel.app",
  "https://sharrifna-staging.vercel.app",
]);

// Determine rate limit category from route path
function getRateLimitCategory(pathname: string): RateLimitCategory | null {
  if (pathname.startsWith("/api/v1/auth")) return "AUTH";
  if (pathname.startsWith("/api/v1/events/") && pathname.includes("/ai/")) return "AI";
  if (pathname.startsWith("/api/v1/events/") && pathname.includes("/campaigns/") && pathname.includes("/send")) return "MESSAGING";
  if (pathname.startsWith("/api/v1/events/") && pathname.includes("/check-in/manual")) return "MANUAL_CODE";
  if (pathname.startsWith("/api/v1/events/") && pathname.includes("/check-in/")) return "SCANNER_CHECK_IN";
  if (pathname.startsWith("/api/v1/admin/")) return "ADMIN";
  if (pathname.startsWith("/api/v1/webhooks/")) return "WEBHOOKS";
  if (pathname.startsWith("/api/v1/public/")) return "PUBLIC";
  return null;
}

export async function middleware(request: any) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method;

  // 1. Generate / Propagate Request Correlation ID
  const requestId = request.headers.get("x-request-id") || `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // 2. CSRF / Origin Check for State-Changing API Requests
  const origin = request.headers.get("origin");
  const isApiRoute = pathname.startsWith("/api/");
  const isStateChanging = ["POST", "PUT", "PATCH", "DELETE"].includes(method);
  const isWebhook = pathname.startsWith("/api/v1/webhooks/");

  // Webhooks have independent cryptographic signature validation
  if (isApiRoute && isStateChanging && origin && !isWebhook) {
    if (!ALLOWED_ORIGINS.has(origin)) {
      logger.warn("CORS/CSRF check rejected unauthorized origin", {
        requestId,
        origin,
        route: pathname,
        method,
      });
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "Cross-Origin request blocked. Unauthorized origin.",
          },
          meta: { timestamp: new Date().toISOString(), requestId },
        },
        { status: 403 }
      );
    }
  }

  // 3. Centralized Differentiated Rate Limiting
  const rateCategory = getRateLimitCategory(pathname);
  if (rateCategory) {
    try {
      // Client identifier from IP / Forwarded header
      const forwardedFor = request.headers.get("x-forwarded-for");
      const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";
      const identifier = `${ip}`;

      const check = await globalRateLimiter.check(identifier, rateCategory);
      if (!check.allowed) {
        logger.warn("Rate limit exceeded", {
          requestId,
          identifier,
          category: rateCategory,
          route: pathname,
          retryAfter: check.retryAfterSeconds,
        });

        return NextResponse.json(
          {
            success: false,
            error: {
              code: "RATE_LIMIT_EXCEEDED",
              message: `Too many requests for category ${rateCategory}. Please retry after ${check.retryAfterSeconds} seconds.`,
            },
            meta: { timestamp: new Date().toISOString(), requestId },
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(check.retryAfterSeconds),
              "X-RateLimit-Limit": String(check.limit),
              "X-RateLimit-Remaining": "0",
              "X-RateLimit-Reset": String(check.resetMs),
              "x-request-id": requestId,
            },
          }
        );
      }
    } catch (rateLimitErr) {
      logger.warn("Rate limit evaluation failed gracefully; continuing request", {
        requestId,
        error: String(rateLimitErr),
      });
    }
  }

  // 4. Handle Preflight OPTIONS
  if (method === "OPTIONS" && isApiRoute) {
    const preflightOrigin = origin && ALLOWED_ORIGINS.has(origin) ? origin : "";
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": preflightOrigin,
        "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, x-request-id",
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Max-Age": "86400",
        "x-request-id": requestId,
      },
    });
  }

  // 5. Proceed with Request & Apply Security Headers
  const response = NextResponse.next();

  // Attach Request Correlation ID
  response.headers.set("x-request-id", requestId);

  // Security Headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // Explicitly allow camera for same-origin (self) so Phase 5 Gate Scanner works seamlessly
  response.headers.set("Permissions-Policy", "camera=(self), microphone=(), geolocation=(), browsing-topics=()");

  // Content Security Policy (Hardened for Production Next.js App Router)
  const isProd = process.env.NODE_ENV === "production";
  const scriptDirectives = isProd
    ? "script-src 'self' 'unsafe-inline'" // 'unsafe-eval' eliminated in production
    : "script-src 'self' 'unsafe-eval' 'unsafe-inline'";

  const cspHeader = [
    "default-src 'self'",
    scriptDirectives,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  response.headers.set("Content-Security-Policy", cspHeader);

  // Staging Robots & Search Engine Indexing Protection
  const isStaging = process.env.APP_ENV === "staging" || process.env.NEXT_PUBLIC_ENVIRONMENT === "staging";
  if (isStaging) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  }

  // HSTS for Production & Staging
  if (process.env.NODE_ENV === "production" || isStaging) {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }

  // CORS for authenticated API responses
  if (isApiRoute && origin && ALLOWED_ORIGINS.has(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
