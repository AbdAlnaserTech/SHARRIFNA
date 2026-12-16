import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkDatabaseConnection, getSession } from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import { createErrorResponse, createSuccessResponse } from "@sharrifna/shared";

export interface LiveProviderCard {
  id: string;
  name: string;
  domain: string;
  priorityLabel: string;
  configured: boolean;
  status: "ACTIVE" | "SANDBOX_READY" | "STANDBY" | "NOT_CONFIGURED";
  circuitState: "CLOSED" | "HALF_OPEN" | "OPEN";
  failureCount: number;
  avgLatencyMs: number | null;
  features: string[];
  requiredEnvKeys: string[];
}

function buildLiveProvidersList(dbConnected: boolean): LiveProviderCard[] {
  const moyasarPub =
    process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY ||
    process.env.MOYASAR_PUBLISHABLE_KEY ||
    "";
  const moyasarSecret =
    process.env.MOYASAR_SECRET_KEY || process.env.MOYASAR_API_KEY || "";
  const moyasarConfigured = Boolean(moyasarPub && moyasarSecret);
  const moyasarLive =
    moyasarConfigured &&
    moyasarPub.startsWith("pk_live_") &&
    moyasarSecret.startsWith("sk_live_");

  const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);
  const waConfigured = Boolean(
    (process.env.META_WA_PHONE_NUMBER_ID || process.env.META_WHATSAPP_PHONE_ID) &&
      (process.env.META_WA_ACCESS_TOKEN || process.env.META_WHATSAPP_ACCESS_TOKEN)
  );
  const unifonicConfigured = Boolean(process.env.UNIFONIC_APP_SID);
  const resendConfigured = Boolean(process.env.RESEND_API_KEY);
  const sesConfigured = Boolean(
    process.env.AWS_SES_ACCESS_KEY_ID && process.env.AWS_SES_SECRET_ACCESS_KEY
  );
  const claudeConfigured = Boolean(process.env.ANTHROPIC_API_KEY);
  const openaiConfigured = Boolean(process.env.OPENAI_API_KEY);
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY);
  const storageMode = (process.env.STORAGE_PROVIDER || "").toUpperCase();
  const storageConfigured = Boolean(
    (storageMode === "R2" || storageMode === "S3") &&
      process.env.STORAGE_ACCESS_KEY_ID &&
      process.env.STORAGE_SECRET_ACCESS_KEY
  );
  const redisConfigured = Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );

  return [
    {
      id: "postgres-supabase",
      name: "Supabase PostgreSQL",
      domain: "قاعدة البيانات (Database)",
      priorityLabel: "المخزن الرئيسي الدائم (Primary Relational Store)",
      configured: dbConnected,
      status: dbConnected ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["Prisma ORM", "PgBouncer Pool", "Multi-Tenant Isolation"],
      requiredEnvKeys: ["DATABASE_URL", "DIRECT_URL"],
    },
    {
      id: "upstash-redis",
      name: "Upstash Redis",
      domain: "الحماية والحدود (Rate Limiting)",
      priorityLabel: "موزّع على حاويات Vercel",
      configured: redisConfigured,
      status: redisConfigured ? "ACTIVE" : "STANDBY",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["Distributed Rate Limit", "Brute-Force Shield", "Serverless REST"],
      requiredEnvKeys: ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"],
    },
    {
      id: "moyasar",
      name: "Moyasar (ميسر)",
      domain: "بوابات الدفع (Payments)",
      priorityLabel: "الأساسي بالسعودية (Mada / Apple Pay)",
      configured: moyasarConfigured,
      status: moyasarLive
        ? "ACTIVE"
        : moyasarConfigured
        ? "SANDBOX_READY"
        : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["مدى (Mada)", "Apple Pay", "Visa / MasterCard", "ZATCA Webhooks"],
      requiredEnvKeys: ["MOYASAR_API_KEY", "MOYASAR_PUBLISHABLE_KEY", "MOYASAR_WEBHOOK_SECRET"],
    },
    {
      id: "stripe",
      name: "Stripe",
      domain: "بوابات الدفع (Payments)",
      priorityLabel: "احتياطي دولي (Global Fallback)",
      configured: stripeConfigured,
      status: stripeConfigured ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["بطاقات دولية", "Apple Pay", "Google Pay"],
      requiredEnvKeys: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
    },
    {
      id: "meta-wa",
      name: "Meta WhatsApp Cloud API",
      domain: "المراسلة الفورية (WhatsApp)",
      priorityLabel: "الأساسي الرسمي (Meta Official)",
      configured: waConfigured,
      status: waConfigured ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["قوالب معتمدة", "عناوين ديناميكية", "تتبع التسليم والقراءة", "تشفير HMAC"],
      requiredEnvKeys: ["META_WA_PHONE_NUMBER_ID", "META_WA_ACCESS_TOKEN", "META_WA_APP_SECRET"],
    },
    {
      id: "unifonic-sms",
      name: "Unifonic (يونيفونيك)",
      domain: "الرسائل النصية (SMS)",
      priorityLabel: "الأساسي بالسعودية (Saudi Native)",
      configured: unifonicConfigured,
      status: unifonicConfigured ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["اسم مرسل معتمد (INVAILIX)", "دعم الترميز العربي UCS2", "تقارير التسليم DLR"],
      requiredEnvKeys: ["UNIFONIC_APP_SID", "UNIFONIC_SENDER_ID"],
    },
    {
      id: "resend-email",
      name: "Resend Email",
      domain: "البريد الإلكتروني (Email)",
      priorityLabel: "الأساسي للرسائل التفاعلية (Primary)",
      configured: resendConfigured,
      status: resendConfigured ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["استعادة كلمة المرور", "التذاكر والفواتير", "التحقق من البريد", "DKIM / SPF"],
      requiredEnvKeys: ["RESEND_API_KEY", "EMAIL_PROVIDER", "EMAIL_FROM"],
    },
    {
      id: "aws-ses",
      name: "AWS SES (Bahrain)",
      domain: "البريد الإلكتروني (Email)",
      priorityLabel: "احتياطي الشركات (Enterprise Fallback)",
      configured: sesConfigured,
      status: sesConfigured ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["إرسال عالي الكثافة", "استضافة إقليمية"],
      requiredEnvKeys: ["AWS_SES_ACCESS_KEY_ID", "AWS_SES_SECRET_ACCESS_KEY"],
    },
    {
      id: "google-gemini",
      name: "Google Gemini 2.5 Flash",
      domain: "الذكاء الاصطناعي (AI Gateway)",
      priorityLabel: "الأساسي والسريع (Cost Optimized)",
      configured: geminiConfigured,
      status: geminiConfigured ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["المستشار الذكي", "صياغة الدعوات", "استهلاك رصيد منخفض"],
      requiredEnvKeys: ["GEMINI_API_KEY"],
    },
    {
      id: "openai-gpt4o",
      name: "OpenAI GPT-4o / mini",
      domain: "الذكاء الاصطناعي (AI Gateway)",
      priorityLabel: "صياغة متعددة اللغات",
      configured: openaiConfigured,
      status: openaiConfigured ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["تحويل النبرات", "توليد منسق JSON", "توزيع الأحمال"],
      requiredEnvKeys: ["OPENAI_API_KEY"],
    },
    {
      id: "anthropic-claude",
      name: "Anthropic Claude 3.7 Sonnet",
      domain: "الذكاء الاصطناعي (AI Gateway)",
      priorityLabel: "صياغة بلاغية فاخرة (Complex Reasoning)",
      configured: claudeConfigured,
      status: claudeConfigured ? "ACTIVE" : "NOT_CONFIGURED",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["أسلوب فاخر وشعري", "بلاغة عربية فصحى", "توليد منسق JSON"],
      requiredEnvKeys: ["ANTHROPIC_API_KEY"],
    },
    {
      id: "storage-s3-r2",
      name: "Cloudflare R2 / AWS S3",
      domain: "التخزين السحابي (Object Storage)",
      priorityLabel: "التخزين الدائم للصور والوسائط (CDN)",
      configured: storageConfigured,
      status: storageConfigured ? "ACTIVE" : "STANDBY",
      circuitState: "CLOSED",
      failureCount: 0,
      avgLatencyMs: null,
      features: ["روابط رفع موقعة SigV4", "فصل الحاويات", "بديل INLINE عند عدم التهيئة"],
      requiredEnvKeys: ["STORAGE_PROVIDER", "STORAGE_ENDPOINT", "STORAGE_ACCESS_KEY_ID", "STORAGE_SECRET_ACCESS_KEY"],
    },
  ];
}

async function authenticateAdmin(minRole: "SUPPORT" | "SUPER_ADMIN") {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;
  if (!token) {
    return { error: NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 }) };
  }
  const session = getSession(token);
  if (!session) {
    return { error: NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 }) };
  }
  try {
    requirePlatformAdmin(
      {
        user: {
          id: session.userId,
          email: "",
          fullName: "",
          isVerified: true,
          platformRole: (session as any).platformRole,
        },
        platformRole: (session as any).platformRole,
      },
      minRole
    );
  } catch (err: any) {
    return { error: NextResponse.json(createErrorResponse("FORBIDDEN", err?.message || "Forbidden"), { status: 403 }) };
  }
  return { session };
}

export async function GET() {
  const auth = await authenticateAdmin("SUPPORT");
  if ("error" in auth && auth.error) return auth.error;

  const dbConnected = await checkDatabaseConnection().catch(() => false);
  const providers = buildLiveProvidersList(dbConnected);

  return NextResponse.json(
    createSuccessResponse({
      role: (auth.session as any).platformRole || "SUPPORT",
      providers,
    })
  );
}

export async function POST(request: Request) {
  const auth = await authenticateAdmin("SUPPORT");
  if ("error" in auth && auth.error) return auth.error;

  const body = await request.json().catch(() => ({}));
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Missing provider id"), { status: 400 });
  }

  const start = Date.now();
  const dbConnected = await checkDatabaseConnection().catch(() => false);
  const providers = buildLiveProvidersList(dbConnected);
  const target = providers.find((p) => p.id === id);

  if (!target) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Unknown provider id"), { status: 404 });
  }

  let probeOk = target.configured;
  let probeMessage = target.configured
    ? `تم التحقق: مفاتيح المزود (${target.name}) مضبوطة وجاهزة للتشغيل.`
    : `المزود (${target.name}) غير مفعّل بعد — المتغيرات المطلوبة: ${target.requiredEnvKeys.join("، ")}.`;

  try {
    if (id === "upstash-redis" && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      const r = await fetch(`${process.env.UPSTASH_REDIS_REST_URL.replace(/\/+$/, "")}/ping`, {
        headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` },
        signal: AbortSignal.timeout(5000),
      });
      probeOk = r.ok;
      probeMessage = r.ok ? "نجح فحص Ping الحي لاتصال Upstash Redis." : `فشل Ping لـ Upstash (${r.status}).`;
    } else if (id === "postgres-supabase") {
      probeOk = dbConnected;
      probeMessage = dbConnected
        ? "نجح الفحص الحي لاتصال PostgreSQL (SELECT 1)."
        : "تعذر الاتصال بقاعدة بيانات PostgreSQL.";
    } else if (id === "resend-email" && process.env.RESEND_API_KEY) {
      const r = await fetch("https://api.resend.com/domains", {
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
        signal: AbortSignal.timeout(5000),
      });
      probeOk = r.ok;
      probeMessage = r.ok ? "نجح الاتصال بحساب Resend عبر API." : `استجاب Resend برمز ${r.status}.`;
    }
  } catch (err: any) {
    probeOk = false;
    probeMessage = `تعذر إتمام الفحص الحي للمزود (${target.name}): ${err?.message || "timeout"}`;
  }

  const latencyMs = Date.now() - start;
  return NextResponse.json(
    createSuccessResponse({
      id,
      ok: probeOk,
      latencyMs,
      status: target.status,
      message: probeMessage,
    })
  );
}
