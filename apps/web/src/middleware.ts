import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { globalRateLimiter, RateLimitCategory, logger } from "@sharrifna/shared/edge";

// Dynamic trusted origins for CORS reflecting only verified deployment hosts (Custom domain: PENDING_OWNER_CONFIRMATION)
export function getAllowedOrigins(): Set<string> {
  const isStrictRemoteProd = process.env.VERCEL_ENV === "production" || process.env.APP_ENV === "production";
  const origins = new Set<string>();

  if (process.env.NEXT_PUBLIC_APP_URL) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL.trim();
    if (!isStrictRemoteProd || (!appUrl.includes("localhost") && !appUrl.includes("127.0.0.1"))) {
      origins.add(appUrl);
    }
  }

  // Verified active deployment hosts on Vercel
  origins.add("https://invailix.vercel.app");
  origins.add("https://sharrifna.vercel.app");

  if (!isStrictRemoteProd) {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
    origins.add("https://staging.sharrifna.com");
    origins.add("https://www.staging.sharrifna.com");
    origins.add("https://sharrifna-staging.vercel.app");
  }

  return origins;
}

/**
 * Verifies if a hostname belongs to trusted SHARRIFNA infrastructure or local testing.
 * Prevents host header injection attacks by refusing unrecognized hosts.
 */
export function isTrustedHost(hostWithPort: string): boolean {
  if (!hostWithPort || typeof hostWithPort !== "string") return false;
  const parts = hostWithPort.split(":");
  const host = parts[0]?.toLowerCase().trim() || "";
  if (!host) return false;

  // 1. Localhost and loopback
  if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
    return true;
  }

  // 2. Private LAN IPs (for mobile/device testing on local Wi-Fi)
  if (
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(host) ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(host)
  ) {
    const isStrictRemoteProd = process.env.VERCEL_ENV === "production" || process.env.APP_ENV === "production";
    return !isStrictRemoteProd;
  }

  // 3. Official Vercel deployment domains & project previews
  if (
    host === "invailix.vercel.app" ||
    host === "sharrifna.vercel.app" ||
    host === "sharrifna-staging.vercel.app"
  ) {
    return true;
  }
  if (host.endsWith(".vercel.app") && (host.startsWith("invailix") || host.startsWith("sharrifna"))) {
    return true;
  }

  // 4. Staging domains
  if (
    host === "staging.sharrifna.com" ||
    host === "www.staging.sharrifna.com" ||
    host === "staging.sharrifna.sa" ||
    host === "www.staging.sharrifna.sa"
  ) {
    return true;
  }

  // 5. Production apex & subdomains
  if (
    host === "sharrifna.sa" ||
    host === "www.sharrifna.sa" ||
    host === "sharrifna.com" ||
    host === "www.sharrifna.com"
  ) {
    return true;
  }

  // 6. Explicitly configured environment app URL
  if (process.env.NEXT_PUBLIC_APP_URL) {
    try {
      const configuredHost = new URL(process.env.NEXT_PUBLIC_APP_URL).hostname.toLowerCase();
      if (host === configuredHost) return true;
    } catch {}
  }

  if (process.env.VERCEL_URL) {
    try {
      const vercelParts = process.env.VERCEL_URL.split(":");
      const vercelHost = vercelParts[0]?.toLowerCase().trim();
      if (vercelHost && host === vercelHost) return true;
    } catch {}
  }

  return false;
}

/**
 * Safely verify if an incoming request is same-origin under RFC 6454 & OWASP CSRF guidelines.
 * Does NOT blindly trust unverified forwarded headers.
 */
export function isSameOriginRequest(request: any, origin: string): boolean {
  if (!origin || typeof origin !== "string") return false;

  try {
    const originUrl = new URL(origin);
    const originHost = originUrl.host.toLowerCase();

    // Browser-enforced Fetch Metadata check:
    // If the browser explicitly marks the request as cross-site, it cannot be same-origin.
    const secFetchSite = request.headers.get("sec-fetch-site");
    if (secFetchSite === "cross-site") {
      return false;
    }

    // 1. Direct comparison with request.nextUrl / request.url origin
    if (request.url) {
      try {
        const reqUrl = new URL(request.url);
        if (originUrl.origin === reqUrl.origin) {
          return true;
        }
      } catch {}
    }
    if (request.nextUrl && originUrl.origin === request.nextUrl.origin) {
      return true;
    }

    // 2. Comparison with request's standard Host header
    const hostHeader = request.headers.get("host")?.toLowerCase();
    if (hostHeader && originHost === hostHeader) {
      return true;
    }

    // 3. For reverse proxy setups (e.g. Vercel edge, AWS ALB, Nginx):
    // Only trust x-forwarded-host if it matches an authorized domain pattern
    const forwardedHost = request.headers.get("x-forwarded-host")?.toLowerCase();
    if (forwardedHost && originHost === forwardedHost) {
      if (isTrustedHost(forwardedHost)) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}

// Anti-spoofing client IP resolution prioritizing edge-verified headers
export function getClientIp(request: any): string {
  const realIp = request.headers.get("x-real-ip");
  if (realIp && typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor && typeof forwardedFor === "string") {
    const parts = forwardedFor.split(",");
    const firstPart = parts[0];
    if (firstPart && firstPart.trim()) {
      return firstPart.trim();
    }
  }

  return "127.0.0.1";
}

// Determine rate limit category from route path
function getRateLimitCategory(pathname: string, method?: string): RateLimitCategory | null {
  if (pathname === "/api/v1/auth/me") return null;
  if (pathname === "/api/v1/auth/reset-password" && method === "GET") return "PUBLIC";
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
  const allowedOrigins = getAllowedOrigins();

  // 1. Generate / Propagate Request Correlation ID
  const requestId = request.headers.get("x-request-id") || `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // 2. CSRF / Origin Check for State-Changing API Requests
  const origin = request.headers.get("origin");
  const isApiRoute = pathname.startsWith("/api/");
  const isStateChanging = ["POST", "PUT", "PATCH", "DELETE"].includes(method);
  const isWebhook = pathname.startsWith("/api/v1/webhooks/");

  // Determine origin validity: true if verified same-origin (RFC 6454 / OWASP) or in allowed origins
  const isSameOrigin = origin ? isSameOriginRequest(request, origin) : false;
  const isAllowedOrigin = origin ? (isSameOrigin || allowedOrigins.has(origin)) : false;

  // Webhooks have independent cryptographic signature validation
  if (isApiRoute && isStateChanging && origin && !isWebhook) {
    if (!isAllowedOrigin) {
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
  const rateCategory = getRateLimitCategory(pathname, method);
  if (rateCategory) {
    try {
      // Client identifier from anti-spoofing IP resolution
      const ip = getClientIp(request);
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
    const preflightOrigin = origin && isAllowedOrigin ? origin : "";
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
  // Explicitly allow camera (Gate Scanner) and microphone (Swan Lullaby parent voice note) for same-origin only
  response.headers.set("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(), browsing-topics=()");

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
  if (isApiRoute && origin && isAllowedOrigin) {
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
