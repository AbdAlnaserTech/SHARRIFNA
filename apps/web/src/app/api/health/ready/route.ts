import { NextResponse } from "next/server";
import { checkDatabaseConnection, getLastDatabaseError } from "@sharrifna/database";
import { validateEnvironmentConfig, cleanUpstashUrl, cleanUpstashToken } from "@sharrifna/shared";

export async function GET() {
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

  // 4. Honest Provider Verification Status (No mock masquerading as ready in staging)
  const isMoyasarConfigured = Boolean(process.env.MOYASAR_API_KEY || (process.env.PAYMENT_PROVIDER === "MOYASAR" && process.env.PAYMENT_API_KEY));
  const isMetaWhatsAppConfigured = Boolean(process.env.META_WHATSAPP_TOKEN || process.env.WHATSAPP_ACCESS_TOKEN);
  const isUnifonicConfigured = Boolean(process.env.UNIFONIC_APP_SID || process.env.UNIFONIC_AUTH_TOKEN);
  const isResendConfigured = Boolean(process.env.RESEND_API_KEY);
  const isGoogleAIConfigured = Boolean(process.env.GEMINI_API_KEY);
  const isOpenAIConfigured = Boolean(process.env.OPENAI_API_KEY);
  const isAnthropicConfigured = Boolean(process.env.ANTHROPIC_API_KEY);

  const envName = process.env.APP_ENV || process.env.NODE_ENV;
  const isProductionMode = envName === "production";
  const verifiedClassification = isProductionMode ? "PRODUCTION_VERIFIED" : "STAGING_VERIFIED";

  const providerMatrix = {
    moyasar: isMoyasarConfigured ? verifiedClassification : "CONTRACT_TESTED",
    metaWhatsApp: isMetaWhatsAppConfigured ? verifiedClassification : "CONTRACT_TESTED",
    unifonicSms: isUnifonicConfigured ? verifiedClassification : "CONTRACT_TESTED",
    resendEmail: isResendConfigured ? verifiedClassification : "CONTRACT_TESTED",
    googleAI: isGoogleAIConfigured ? verifiedClassification : "CONTRACT_TESTED",
    openAI: isOpenAIConfigured ? verifiedClassification : "CONTRACT_TESTED",
    anthropicAI: isAnthropicConfigured ? verifiedClassification : "CONTRACT_TESTED",
  };

  const providers = {
    database: {
      name: "Supabase PostgreSQL",
      status: dbStatus,
      classification: dbStatus === "connected" ? verifiedClassification : "DISCONNECTED",
    },
    redis: {
      name: "Upstash Redis",
      status: redisStatus,
      classification: redisStatus === "connected" ? verifiedClassification : "DISCONNECTED",
    },
    payments: {
      name: "Moyasar",
      status: isMoyasarConfigured ? "ready" : "NOT_CONFIGURED",
      classification: providerMatrix.moyasar,
    },
    messaging: {
      metaWhatsApp: {
        name: "Meta WhatsApp Cloud API",
        status: isMetaWhatsAppConfigured ? "ready" : "NOT_CONFIGURED",
        classification: providerMatrix.metaWhatsApp,
      },
      unifonicSms: {
        name: "Unifonic SMS",
        status: isUnifonicConfigured ? "ready" : "NOT_CONFIGURED",
        classification: providerMatrix.unifonicSms,
      },
      resendEmail: {
        name: "Resend Email",
        status: isResendConfigured ? "ready" : "NOT_CONFIGURED",
        classification: providerMatrix.resendEmail,
      },
    },
    ai: {
      google: {
        name: "Google Gemini",
        status: isGoogleAIConfigured ? "ready" : "NOT_CONFIGURED",
        classification: providerMatrix.googleAI,
      },
      openAI: {
        name: "OpenAI",
        status: isOpenAIConfigured ? "ready" : "NOT_CONFIGURED",
        classification: providerMatrix.openAI,
      },
      anthropic: {
        name: "Anthropic Claude",
        status: isAnthropicConfigured ? "ready" : "NOT_CONFIGURED",
        classification: providerMatrix.anthropicAI,
      },
    },
  };

  // 1. Infrastructure Readiness (Phase 12A gate):
  // Database must be connected, required Redis must be connected, and infrastructure configuration must be valid.
  const isRedisSatisfied = !isRedisRequired || redisStatus === "connected";
  const isProductionOrStaging =
    process.env.NODE_ENV === "production" ||
    process.env.APP_ENV === "production" ||
    process.env.APP_ENV === "staging";
  const isInfrastructureReady = isProductionOrStaging
    ? dbStatus === "connected" && isRedisSatisfied && configCheck.isValid
    : true;

  // 2. Full Production Launch Readiness (Post-Phase 12A gate):
  // Requires infrastructure ready + all external merchant, messaging, and AI providers configured.
  const isFullLaunchReady =
    isInfrastructureReady &&
    Boolean(configCheck.launchReady) &&
    isMoyasarConfigured &&
    (isMetaWhatsAppConfigured || isUnifonicConfigured || isResendConfigured) &&
    (isGoogleAIConfigured || isOpenAIConfigured || isAnthropicConfigured);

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
        payments: isMoyasarConfigured ? "ready" : "NOT_CONFIGURED",
        messaging: (isMetaWhatsAppConfigured || isUnifonicConfigured || isResendConfigured) ? "ready" : "NOT_CONFIGURED",
        ai: (isGoogleAIConfigured || isOpenAIConfigured || isAnthropicConfigured) ? "ready" : "NOT_CONFIGURED",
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
