"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Plug, ShieldAlert } from "lucide-react";

interface ProviderCardProps {
  id: string;
  name: string;
  domain: string;
  priorityLabel: string;
  configured: boolean;
  status: "ACTIVE" | "SANDBOX_READY" | "STANDBY" | "NOT_CONFIGURED" | "CIRCUIT_OPEN";
  circuitState: "CLOSED" | "HALF_OPEN" | "OPEN";
  failureCount: number;
  avgLatencyMs: number | null;
  features: string[];
  requiredEnvKeys?: string[];
}

export default function AdminProvidersPage() {
  const router = useRouter();
  const [providers, setProviders] = useState<ProviderCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [currentRole, setCurrentRole] = useState<string>("SUPPORT");

  useEffect(() => {
    let active = true;
    async function loadProviders() {
      try {
        const res = await fetch("/api/v1/admin/providers", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/login?callbackUrl=/admin/providers");
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (res.status === 403 || !res.ok || !json?.success) {
          setAuthError(
            json?.error?.message || "لا تملك صلاحيات إدارية لعرض مصفوفة المزودين."
          );
          setLoading(false);
          return;
        }
        setCurrentRole(json.data?.role || "SUPPORT");
        setProviders(json.data?.providers || []);
      } catch {
        if (active) setAuthError("تعذر تحميل حالة المزودين من الخادم.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProviders();
    return () => {
      active = false;
    };
  }, [router]);

  const handleTestConnection = async (id: string) => {
    setTestingId(id);
    setMessage(null);
    try {
      const res = await fetch("/api/v1/admin/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setMessage({
          ok: false,
          text: json?.error?.message || "فشل فحص الاتصال بالخادم.",
        });
        return;
      }
      setProviders((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, avgLatencyMs: json.data?.latencyMs ?? p.avgLatencyMs } : p
        )
      );
      setMessage({
        ok: Boolean(json.data?.ok),
        text: json.data?.message || "اكتمل فحص الجاهزية.",
      });
    } catch {
      setMessage({ ok: false, text: "خطأ في الاتصال بالخادم أثناء الفحص." });
    } finally {
      setTestingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-white flex items-center justify-center p-6" dir="rtl">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
          <p className="text-xs text-[#D4D0CD]">جارٍ التحقق من الصلاحيات وقراءة حالة المزودين الحية...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-white flex items-center justify-center p-6" dir="rtl">
        <div className="max-w-md w-full p-6 rounded-2xl bg-[#252322] border border-red-500/40 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-red-400 mx-auto" />
          <h1 className="text-lg font-bold">وصول إداري محصور</h1>
          <p className="text-xs text-[#D4D0CD]">{authError}</p>
          <Link
            href="/dashboard"
            className="inline-block px-4 py-2 bg-[#BC9368] text-[#0C0A0A] rounded-xl text-xs font-bold"
          >
            العودة إلى لوحة التحكم
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] p-6 lg:p-10 font-sans" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#5A5759]/40 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#BC9368]/15 border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
                <Plug className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold text-[#FFFFFF]">مصفوفة مزودي الخدمات والربط الخارجي</h1>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#252322] border border-[#BC9368]/40 text-[#D5B490]">
                {currentRole}
              </span>
            </div>
            <p className="text-sm text-[#D4D0CD] mt-1">
              فحص مباشر لتهيئة المفاتيح الحية على بيئة التشغيل، وحالة الاتصال لجميع البوابات (بدون كشف أي مفاتيح سرية).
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
          <div
            className={`text-xs p-3 rounded-xl flex justify-between items-center border ${
              message.ok
                ? "bg-emerald-950/60 border-emerald-800 text-emerald-300"
                : "bg-amber-950/60 border-amber-700 text-amber-200"
            }`}
          >
            <span>{message.ok ? "✓" : "!"} {message.text}</span>
            <button onClick={() => setMessage(null)} className="font-bold cursor-pointer">✕</button>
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
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#1B1B1B] text-[#D5B490] border border-[#5A5759]/40">
                      {p.domain}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                        p.status === "ACTIVE"
                          ? "bg-emerald-950/60 text-emerald-400 border-emerald-800"
                          : p.status === "SANDBOX_READY"
                          ? "bg-sky-950/60 text-sky-400 border-sky-800"
                          : p.status === "STANDBY"
                          ? "bg-amber-950/60 text-amber-400 border-amber-800"
                          : isCircuitOpen
                          ? "bg-red-950/60 text-red-400 border-red-800"
                          : "bg-neutral-800 text-neutral-400 border-neutral-700"
                      }`}
                    >
                      {p.status === "ACTIVE"
                        ? "مفعّل ومتصل (Live)"
                        : p.status === "SANDBOX_READY"
                        ? "مفاتيح اختبار (Sandbox)"
                        : p.status === "STANDBY"
                        ? "احتياطي / بديل مفعّل"
                        : isCircuitOpen
                        ? "قاطع الدائرة مفتوح"
                        : "غير مهيأ بعد"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#FFFFFF]">{p.name}</h3>
                    <p className="text-xs text-[#BC9368] font-medium mt-0.5">{p.priorityLabel}</p>
                  </div>

                  <div className="bg-[#1B1B1B] rounded-xl p-3 text-xs space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[#D4D0CD]">حالة الاعتماد:</span>
                      <span className={`font-mono font-bold ${p.configured ? "text-emerald-400" : "text-amber-300"}`}>
                        {p.configured ? "CONFIGURED" : "MISSING_KEYS"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#D4D0CD]">زمن الاستجابة:</span>
                      <span className="font-mono text-[#D5B490]">
                        {p.avgLatencyMs !== null ? `${p.avgLatencyMs} ms` : "اضغط للفحص"}
                      </span>
                    </div>
                    {!p.configured && p.requiredEnvKeys && p.requiredEnvKeys.length > 0 && (
                      <div className="pt-1 border-t border-[#5A5759]/30 text-[10px] text-[#ABA49D] font-mono" dir="ltr">
                        {p.requiredEnvKeys.join(" · ")}
                      </div>
                    )}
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
                    className="flex-1 py-2 px-3 bg-[#1B1B1B] border border-[#5A5759] hover:border-[#BC9368] text-xs font-semibold text-[#FFFFFF] rounded-xl transition text-center cursor-pointer"
                  >
                    {testingId === p.id ? "جاري الفحص..." : "فحص الجاهزية الحية"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
