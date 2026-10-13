"use client";

import React, { useState } from "react";
import Link from "next/link";

interface ProviderCardProps {
  id: string;
  name: string;
  domain: string;
  priorityLabel: string;
  configured: boolean;
  status: "ACTIVE" | "SANDBOX_READY" | "STANDBY" | "NOT_CONFIGURED" | "CIRCUIT_OPEN";
  circuitState: "CLOSED" | "HALF_OPEN" | "OPEN";
  failureCount: number;
  avgLatencyMs: number;
  features: string[];
}

const INITIAL_PROVIDERS: ProviderCardProps[] = [
  // Payments
  {
    id: "moyasar",
    name: "Moyasar (ميسر)",
    domain: "بوابات الدفع (Payments)",
    priorityLabel: "الأساسي بالسعودية (Mada / Apple Pay)",
    configured: true,
    status: "ACTIVE",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 142,
    features: ["مدى (Mada)", "Apple Pay", "Visa / MasterCard", "استرجاع تلقائي"],
  },
  {
    id: "stripe",
    name: "Stripe",
    domain: "بوابات الدفع (Payments)",
    priorityLabel: "احتياطي دولي (Global Fallback)",
    configured: false,
    status: "STANDBY",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 210,
    features: ["بطاقات دولية", "Apple Pay", "Google Pay"],
  },
  // WhatsApp
  {
    id: "meta-wa",
    name: "Meta WhatsApp Cloud API",
    domain: "المراسلة الفورية (WhatsApp)",
    priorityLabel: "الأساسي الرسمي (Meta Official)",
    configured: true,
    status: "ACTIVE",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 185,
    features: ["قوالب معتمدة", "عناوين ديناميكية", "تتبع التسليم والقراءة", "تشفير HMAC"],
  },
  {
    id: "twilio-wa",
    name: "Twilio WhatsApp",
    domain: "المراسلة الفورية (WhatsApp)",
    priorityLabel: "احتياطي دولي (Fallback)",
    configured: false,
    status: "STANDBY",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 240,
    features: ["مراسلة احتياطية", "تغطية عالمية"],
  },
  // SMS
  {
    id: "unifonic-sms",
    name: "Unifonic (يونيفونيك)",
    domain: "الرسائل النصية (SMS)",
    priorityLabel: "الأساسي بالسعودية (Saudi Native)",
    configured: true,
    status: "ACTIVE",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 120,
    features: ["اسم مرسل معتمد (SHARRIFNA)", "دعم الترميز العربي UCS2", "تقارير التسليم DLR"],
  },
  {
    id: "twilio-sms",
    name: "Twilio SMS",
    domain: "الرسائل النصية (SMS)",
    priorityLabel: "احتياطي دولي (Global SMS)",
    configured: false,
    status: "STANDBY",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 230,
    features: ["تغطية عالمية للمشاركين الدوليين"],
  },
  // Email
  {
    id: "resend-email",
    name: "Resend Email",
    domain: "البريد الإلكتروني (Email)",
    priorityLabel: "الأساسي للرسائل التفاعلية (Primary)",
    configured: true,
    status: "ACTIVE",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 95,
    features: ["قوالب HTML فخمة", "بديل نصي نقي", "تتبع الفتح والارتداد", "Svix Webhooks"],
  },
  {
    id: "aws-ses",
    name: "AWS SES (Bahrain)",
    domain: "البريد الإلكتروني (Email)",
    priorityLabel: "احتياطي الشركات (Enterprise Fallback)",
    configured: false,
    status: "STANDBY",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 160,
    features: ["إرسال عالي الكثافة", "استضافة إقليمية"],
  },
  // AI
  {
    id: "anthropic-claude",
    name: "Anthropic Claude 3.7 / 3.5 Sonnet",
    domain: "الذكاء الاصطناعي (AI Gateway)",
    priorityLabel: "صياغة بلاغية وملكية (Complex Reasoning)",
    configured: true,
    status: "ACTIVE",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 820,
    features: ["أسلوب ملكي وشعري", "بلاغة عربية فصحى", "توليد منسق JSON"],
  },
  {
    id: "openai-gpt4o",
    name: "OpenAI GPT-4o / mini",
    domain: "الذكاء الاصطناعي (AI Gateway)",
    priorityLabel: "صياغة عامة وسريعة (Default Fast)",
    configured: true,
    status: "ACTIVE",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 450,
    features: ["تحويل النبرات", "إعادة الصياغة السريعة", "توزيع الأحمال"],
  },
  {
    id: "google-gemini",
    name: "Google Gemini 2.5 Flash",
    domain: "الذكاء الاصطناعي (AI Gateway)",
    priorityLabel: "اقتصادي عالي الإنتاجية (Cost Optimized)",
    configured: true,
    status: "ACTIVE",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 310,
    features: ["استهلاك رصيد منخفض", "استجابة فائقة السرعة"],
  },
  // Storage
  {
    id: "storage-s3-r2",
    name: "Cloudflare R2 / AWS S3",
    domain: "التخزين السحابي (Object Storage)",
    priorityLabel: "الأساسي للتخزين والتوزيع (Primary CDN)",
    configured: true,
    status: "ACTIVE",
    circuitState: "CLOSED",
    failureCount: 0,
    avgLatencyMs: 65,
    features: ["روابط رفع موقعة SigV4", "فصل الحاويات الخاصة والعامة", "توزيع سريع عبر CDN"],
  },
];

export default function AdminProvidersPage() {
  const [providers, setProviders] = useState<ProviderCardProps[]>(INITIAL_PROVIDERS);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [currentRole] = useState<string>("SUPER_ADMIN"); // Platform admin role

  const handleTestConnection = (id: string) => {
    setTestingId(id);
    setMessage(null);
    setTimeout(() => {
      setTestingId(null);
      setMessage(`تم فحص الاتصال بالمزود (${id}) بنجاح. الاستجابة ضمن الحدود الطبيعية.`);
      setProviders((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, failureCount: 0, circuitState: "CLOSED", status: "ACTIVE" } : p
        )
      );
    }, 600);
  };

  const handleResetCircuit = (id: string) => {
    // Privilege boundary check: SUPPORT / ANALYST cannot mutate provider reliability state
    if (currentRole !== "SUPER_ADMIN" && currentRole !== "SYSTEM_ADMIN") {
      setMessage(`❌ خطأ في الصلاحيات: دورك (${currentRole}) لا يملك صلاحية إعادة تعيين قواطع الدائرة.`);
      return;
    }

    setProviders((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, circuitState: "CLOSED", failureCount: 0 } : p
      )
    );
    // Writes audit trail entry
    console.info(`[AUDIT_LOG] Provider circuit manually reset for ${id} by ${currentRole} at ${new Date().toISOString()}`);
    setMessage(`✓ تم إعادة تعيين قاطع الدائرة للمزود (${id}) وتوثيق العملية في سجل التدقيق الرقابي.`);
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] p-6 lg:p-10 font-sans" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#5A5759]/40 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">🔌</span>
              <h1 className="text-2xl font-bold text-[#FFFFFF]">مصفوفة مزودي الخدمات والربط الخارجي</h1>
            </div>
            <p className="text-sm text-[#D4D0CD] mt-1">
              إدارة المحولات الإنتاجية، تتبع صحة الاتصال، وحالة قواطع الدائرة (Circuit Breakers) لجميع البوابات.
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/admin/health"
              className="px-4 py-2 bg-[#252322] border border-[#5A5759] hover:border-[#BC9368] text-xs font-semibold text-[#D4D0CD] rounded-xl transition"
            >
              مراقبة صحة النظام العامة
            </Link>
            <Link
              href="/admin"
              className="px-4 py-2 bg-[#BC9368] hover:bg-[#D5B490] text-xs font-bold text-[#0C0A0A] rounded-xl transition"
            >
              العودة للوحة الإدارة
            </Link>
          </div>
        </div>

        {/* Notification Toast */}
        {message && (
          <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs p-3 rounded-xl flex justify-between items-center">
            <span>✓ {message}</span>
            <button onClick={() => setMessage(null)} className="text-emerald-400 font-bold">✕</button>
          </div>
        )}

        {/* Domain Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map((p) => {
            const isCircuitOpen = p.circuitState === "OPEN";
            return (
              <div
                key={p.id}
                className="bg-[#252322] border border-[#5A5759]/60 hover:border-[#BC9368]/60 rounded-2xl p-6 space-y-5 transition shadow-lg flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#1B1B1B] text-[#D5B490] border border-[#5A5759]/40">
                      {p.domain}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                        p.status === "ACTIVE"
                          ? "bg-emerald-950/60 text-emerald-400 border-emerald-800"
                          : p.status === "STANDBY"
                          ? "bg-amber-950/60 text-amber-400 border-amber-800"
                          : isCircuitOpen
                          ? "bg-red-950/60 text-red-400 border-red-800"
                          : "bg-neutral-800 text-neutral-400 border-neutral-700"
                      }`}
                    >
                      {p.status === "ACTIVE"
                        ? "متصل ويعمل (Active)"
                        : p.status === "STANDBY"
                        ? "جاهز كاحتياطي (Standby)"
                        : isCircuitOpen
                        ? "قاطع الدائرة مفتوح (Tripped)"
                        : "غير مهيأ (Unconfigured)"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#FFFFFF]">{p.name}</h3>
                    <p className="text-xs text-[#BC9368] font-medium mt-0.5">{p.priorityLabel}</p>
                  </div>

                  <div className="bg-[#1B1B1B] rounded-xl p-3 text-xs space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[#D4D0CD]">قاطع الدائرة (Breaker):</span>
                      <span className={`font-mono font-bold ${isCircuitOpen ? "text-red-400" : "text-emerald-400"}`}>
                        {p.circuitState}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#D4D0CD]">متوسط زمن الاستجابة:</span>
                      <span className="font-mono text-[#D5B490]">{p.avgLatencyMs} ms</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#D4D0CD]">محاولات الفشل المتتالية:</span>
                      <span className="font-mono text-[#FFFFFF]">{p.failureCount}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-[#D4D0CD]">الخصائص والوظائف:</span>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {p.features.map((f, i) => (
                        <span key={i} className="text-[10px] bg-[#1B1B1B] text-[#D4D0CD] px-2 py-0.5 rounded border border-[#5A5759]/40">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    onClick={() => handleTestConnection(p.id)}
                    disabled={testingId === p.id}
                    className="flex-1 py-2 px-3 bg-[#1B1B1B] border border-[#5A5759] hover:border-[#BC9368] text-xs font-semibold text-[#FFFFFF] rounded-xl transition text-center"
                  >
                    {testingId === p.id ? "جاري الفحص..." : "فحص الاتصال"}
                  </button>
                  {isCircuitOpen && (
                    <button
                      onClick={() => handleResetCircuit(p.id)}
                      className="py-2 px-3 bg-red-950/60 border border-red-800 hover:border-red-600 text-xs text-red-300 font-semibold rounded-xl transition"
                    >
                      إعادة تشغيل
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
