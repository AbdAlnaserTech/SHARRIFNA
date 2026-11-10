import { NextResponse } from "next/server";
import { checkDatabaseConnection, getLastDatabaseError } from "@sharrifna/database";
import { validateEnvironmentConfig, cleanUpstashUrl, cleanUpstashToken } from "@sharrifna/shared";
import { isAuthorizedHealthOperator } from "@sharrifna/auth";

export async function GET(req: Request) {
  const timestamp = new Date().toISOString();
  
  // 1. Verify Database Connectivity
  let dbStatus: "connected" | "disconnected" = "disconnected";
  try {
    const isConnected = await checkDatabaseConnection();
    dbStatus = isConnected ? "connected" : "disconnected";
  } catch {
    dbStatus = "disconnected";
  }
  const dbErrorDiagnostic = getLastDatabaseError();

  // 2. Verify Redis / Rate Limit Connectivity (when configured or required in staging/production)
  let redisStatus: "connected" | "disconnected" | "not_configured" = "not_configured";
  let redisErrorDiagnostic: string | null = null;
  const isRedisRequired =
    process.env.RATE_LIMIT_STORE === "REDIS" ||
    process.env.APP_ENV === "staging" ||
    process.env.APP_ENV === "production" ||
    process.env.NODE_ENV === "production";
  const upstashUrl = cleanUpstashUrl(process.env.UPSTASH_REDIS_REST_URL);
  const upstashToken = cleanUpstashToken(process.env.UPSTASH_REDIS_REST_TOKEN);

  if (upstashUrl && upstashToken) {
    try {
      const pingRes = await fetch(`${upstashUrl}/ping`, {
        headers: { Authorization: `Bearer ${upstashToken}` },
        signal: AbortSignal.timeout(3000),
      });
      if (pingRes.ok) {
        redisStatus = "connected";
      } else {
        redisStatus = "disconnected";
        redisErrorDiagnostic = `HTTP_${pingRes.status}_${pingRes.statusText || "UNAUTHORIZED"}`;
      }
    } catch (err: any) {
      redisStatus = "disconnected";
      redisErrorDiagnostic = `NETWORK_ERROR: ${err?.message || "connection failed"}`;
    }
  } else if (isRedisRequired) {
    redisStatus = "disconnected";
    redisErrorDiagnostic = "MISSING_CREDENTIALS: UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN not configured";
  }

  // 3. Verify Config Integrity
  const configCheck = validateEnvironmentConfig(process.env);

  // 4. Honest Provider Verification Status
  // Provider readiness logic MUST NOT label a provider VERIFIED merely because an API key exists.
  // Distinction: NOT_CONFIGURED (no key) vs CONFIGURED (key supplied, awaiting live ping).
  const isMoyasarConfigured = Boolean(process.env.MOYASAR_API_KEY || (process.env.PAYMENT_PROVIDER === "MOYASAR" && process.env.PAYMENT_API_KEY));
  const isMetaWhatsAppConfigured = Boolean(process.env.META_WHATSAPP_TOKEN || process.env.WHATSAPP_ACCESS_TOKEN);
  const isUnifonicConfigured = Boolean(process.env.UNIFONIC_APP_SID || process.env.UNIFONIC_AUTH_TOKEN);
  const isResendConfigured = Boolean(process.env.RESEND_API_KEY);
  const isGoogleAIConfigured = Boolean(process.env.GEMINI_API_KEY);
  const isOpenAIConfigured = Boolean(process.env.OPENAI_API_KEY);
  const isAnthropicConfigured = Boolean(process.env.ANTHROPIC_API_KEY);

  const envName = process.env.APP_ENV || process.env.NODE_ENV;
  const isProductionMode = envName === "production";

  const providerMatrix = {
    moyasar: isMoyasarConfigured ? "CONFIGURED" : "NOT_CONFIGURED",
    metaWhatsApp: isMetaWhatsAppConfigured ? "CONFIGURED" : "NOT_CONFIGURED",
    unifonicSms: isUnifonicConfigured ? "CONFIGURED" : "NOT_CONFIGURED",
    resendEmail: isResendConfigured ? "CONFIGURED" : "NOT_CONFIGURED",
    googleAI: isGoogleAIConfigured ? "CONFIGURED" : "NOT_CONFIGURED",
    openAI: isOpenAIConfigured ? "CONFIGURED" : "NOT_CONFIGURED",
    anthropicAI: isAnthropicConfigured ? "CONFIGURED" : "NOT_CONFIGURED",
  };

  const providers = {
    database: {
      name: "PostgreSQL Database",
      status: dbStatus,
      classification: dbStatus === "connected" ? (isProductionMode ? "PRODUCTION_CONNECTED" : "CONNECTED") : "DISCONNECTED",
    },
    redis: {
      name: "Upstash Redis",
      status: redisStatus,
      classification: redisStatus === "connected" ? (isProductionMode ? "PRODUCTION_CONNECTED" : "CONNECTED") : (redisStatus === "not_configured" ? "NOT_CONFIGURED" : "DISCONNECTED"),
    },
    payments: {
      name: "Moyasar",
      status: isMoyasarConfigured ? "configured" : "not_configured",
      classification: providerMatrix.moyasar,
    },
    messaging: {
      metaWhatsApp: {
        name: "Meta WhatsApp Cloud API",
        status: isMetaWhatsAppConfigured ? "configured" : "not_configured",
        classification: providerMatrix.metaWhatsApp,
      },
      unifonicSms: {
        name: "Unifonic SMS",
        status: isUnifonicConfigured ? "configured" : "not_configured",
        classification: providerMatrix.unifonicSms,
      },
      resendEmail: {
        name: "Resend Email",
        status: isResendConfigured ? "configured" : "not_configured",
        classification: providerMatrix.resendEmail,
      },
    },
    ai: {
      google: {
        name: "Google Gemini",
        status: isGoogleAIConfigured ? "configured" : "not_configured",
        classification: providerMatrix.googleAI,
      },
      openAI: {
        name: "OpenAI",
        status: isOpenAIConfigured ? "configured" : "not_configured",
        classification: providerMatrix.openAI,
      },
      anthropic: {
        name: "Anthropic Claude",
        status: isAnthropicConfigured ? "configured" : "not_configured",
        classification: providerMatrix.anthropicAI,
      },
    },
  };

  // Infrastructure Readiness:
  // Database must be connected, required Redis must be connected, and configuration must be valid.
  const isRedisSatisfied = !isRedisRequired || redisStatus === "connected";
  const isProductionOrStaging =
    process.env.NODE_ENV === "production" ||
    process.env.APP_ENV === "production" ||
    process.env.APP_ENV === "staging";
  const isInfrastructureReady = isProductionOrStaging
    ? dbStatus === "connected" && isRedisSatisfied && configCheck.isValid
    : true;

  // Full Launch Readiness:
  const isFullLaunchReady =
    isInfrastructureReady &&
    Boolean(configCheck.launchReady) &&
    isMoyasarConfigured &&
    (isMetaWhatsAppConfigured || isUnifonicConfigured || isResendConfigured) &&
    (isGoogleAIConfigured || isOpenAIConfigured || isAnthropicConfigured);

  const isAuthorized = isAuthorizedHealthOperator(req);

  // Minimal public status response — does NOT leak configuration, database errors, or internal diagnostics
  if (!isAuthorized) {
    return NextResponse.json(
      { status: isInfrastructureReady ? "ready" : "not_ready" },
      { status: isInfrastructureReady ? 200 : 503 }
    );
  }

  // Detailed operational diagnostics restricted to authorized operators only
  return NextResponse.json(
    {
      status: isInfrastructureReady ? "ready" : "not_ready",
      infrastructureStatus: isInfrastructureReady ? "ready" : "not_ready",
      launchReadiness: isFullLaunchReady ? "ready" : "not_ready",
      phase12aStatus: isInfrastructureReady ? "PASS" : "FAIL",
      timestamp,
      environment: process.env.APP_ENV || process.env.NODE_ENV,
      infrastructure: {
        database: dbStatus,
        databaseError: dbErrorDiagnostic,
        redis: redisStatus,
        redisError: redisErrorDiagnostic,
        configuration: configCheck.isValid ? "valid" : "invalid",
      },
      checks: {
        database: dbStatus,
        databaseError: dbErrorDiagnostic,
        redis: redisStatus,
        redisError: redisErrorDiagnostic,
        configuration: configCheck.isValid ? "valid" : "invalid",
        payments: isMoyasarConfigured ? "configured" : "NOT_CONFIGURED",
        messaging: (isMetaWhatsAppConfigured || isUnifonicConfigured || isResendConfigured) ? "configured" : "NOT_CONFIGURED",
        ai: (isGoogleAIConfigured || isOpenAIConfigured || isAnthropicConfigured) ? "configured" : "NOT_CONFIGURED",
      },
      providers,
      providerMatrix,
      errors: configCheck.errors,
      warnings: configCheck.warnings,
      uptimeSeconds: Math.floor(process.uptime()),
    },
    { status: isInfrastructureReady ? 200 : 503 }
  );
}
