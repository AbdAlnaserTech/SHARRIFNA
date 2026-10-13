"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface HealthData {
  timestamp: string;
  system: {
    status: string;
    uptime: number;
    nodeEnv: string;
    memoryUsage: { rss: number; heapTotal: number; heapUsed: number };
  };
  database: {
    status: string;
    provider: string;
  };
  providers: {
    ai: { configuredProvider: string; status: string };
    messaging: { configuredProvider: string; status: string };
    payments: { configuredProvider: string; status: string };
  };
  backups: {
    lastBackupTimestamp: string;
    backupStatus: string;
    retentionDays: number;
  };
}

export default function AdminHealthPage() {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/admin/health");
      const json = await res.json();
      if (json.data) setData(json.data);
    } catch (err) {
      console.error("Failed to fetch health status", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const getStatusBadge = (status: string) => {
    if (status === "HEALTHY" || status === "CONNECTED" || status === "SUCCESS" || status === "MOCK_READY") {
      return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800">سليم (Healthy)</span>;
    }
    if (status === "DEGRADED") {
      return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-950/80 text-amber-400 border border-amber-800">محدود (Degraded)</span>;
    }
    return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-950/80 text-rose-400 border border-rose-800">غير متاح (Unavailable)</span>;
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] font-sans p-6 md:p-10" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-[#5A5759]/40 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#FFFFFF]">صحة النظام والعمليات (System Health)</h1>
            <p className="text-sm text-[#D4D0CD] mt-1">مراقبة الجاهزية التشغيلية، قاعدة البيانات، والمزودين الخارجيين</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchHealth}
              disabled={loading}
              className="px-4 py-2 bg-[#252322] border border-[#5A5759] text-sm rounded-lg hover:border-[#BC9368] transition"
            >
              {loading ? "جارِ التحديث..." : "تحديث الفحص"}
            </button>
            <Link
              href="/admin"
              className="px-4 py-2 bg-[#BC9368] text-black font-semibold text-sm rounded-lg hover:bg-[#D5B490] transition"
            >
              العودة للوحة الإدارة
            </Link>
          </div>
        </div>

        {data && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#252322] p-5 rounded-xl border border-[#5A5759]/50">
              <span className="text-xs text-[#D4D0CD]">حالة النظام الأساسية</span>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-lg font-bold">{data.system.nodeEnv}</span>
                {getStatusBadge(data.system.status)}
              </div>
              <p className="text-xs text-[#D4D0CD] mt-2">مدة التشغيل: {Math.floor(data.system.uptime / 60)} دقيقة</p>
            </div>

            <div className="bg-[#252322] p-5 rounded-xl border border-[#5A5759]/50">
              <span className="text-xs text-[#D4D0CD]">قاعدة البيانات (PostgreSQL)</span>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-lg font-bold">{data.database.provider}</span>
                {getStatusBadge(data.database.status)}
              </div>
              <p className="text-xs text-[#D4D0CD] mt-2">مصدر الحقيقة المركزي</p>
            </div>

            <div className="bg-[#252322] p-5 rounded-xl border border-[#5A5759]/50">
              <span className="text-xs text-[#D4D0CD]">محرك الذكاء الاصطناعي (AI)</span>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-lg font-bold">{data.providers.ai.configuredProvider}</span>
                {getStatusBadge(data.providers.ai.status)}
              </div>
              <p className="text-xs text-[#D4D0CD] mt-2">توليد نصوص وثيمات الدعوات</p>
            </div>

            <div className="bg-[#252322] p-5 rounded-xl border border-[#5A5759]/50">
              <span className="text-xs text-[#D4D0CD]">النسخ الاحتياطي (Backups)</span>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-lg font-bold">يومي (Daily)</span>
                {getStatusBadge(data.backups.backupStatus)}
              </div>
              <p className="text-xs text-[#D4D0CD] mt-2">الاحتفاظ: {data.backups.retentionDays} يوماً</p>
            </div>
          </div>
        )}

        {/* Detailed Services & Memory */}
        {data && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#252322] p-6 rounded-xl border border-[#5A5759]/50 space-y-4">
              <h2 className="text-base font-semibold border-b border-[#5A5759]/30 pb-3">تكاملات المزودين (Integrations)</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-[#5A5759]/20">
                  <div>
                    <span className="font-medium text-sm">بوابة الدفع الإلكتروني</span>
                    <p className="text-xs text-[#D4D0CD]">{data.providers.payments.configuredProvider}</p>
                  </div>
                  {getStatusBadge(data.providers.payments.status)}
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#5A5759]/20">
                  <div>
                    <span className="font-medium text-sm">مزود الإرسال والتنبيهات (Messaging)</span>
                    <p className="text-xs text-[#D4D0CD]">{data.providers.messaging.configuredProvider}</p>
                  </div>
                  {getStatusBadge(data.providers.messaging.status)}
                </div>
              </div>
            </div>

            <div className="bg-[#252322] p-6 rounded-xl border border-[#5A5759]/50 space-y-4">
              <h2 className="text-base font-semibold border-b border-[#5A5759]/30 pb-3">استهلاك الذاكرة وحالة الخادم</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-[#D4D0CD]">مساحة الذاكرة المستخدمة (Heap Used):</span>
                  <span className="font-mono">{Math.round(data.system.memoryUsage.heapUsed / 1024 / 1024)} MB</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#D4D0CD]">إجمالي الذاكرة المخصصة (Heap Total):</span>
                  <span className="font-mono">{Math.round(data.system.memoryUsage.heapTotal / 1024 / 1024)} MB</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#D4D0CD]">مساحة RSS:</span>
                  <span className="font-mono">{Math.round(data.system.memoryUsage.rss / 1024 / 1024)} MB</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
