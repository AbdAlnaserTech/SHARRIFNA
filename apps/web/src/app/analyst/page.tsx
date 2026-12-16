"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useDirection } from "@/providers/DirectionProvider";
import {
  BarChart3,
  Download,
  TrendingUp,
  Users,
  Calendar,
  Sparkles,
  MessageSquare,
  Building2,
  ShieldAlert,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

export default function AnalystDashboardPage() {
  const router = useRouter();
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "commerce" | "events" | "ai">("overview");
  const [metrics, setMetrics] = useState<any>(null);
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [commerceReport, setCommerceReport] = useState<any>(null);
  const [aiReport, setAiReport] = useState<any>(null);
  const [msgReport, setMsgReport] = useState<any>(null);

  useEffect(() => {
    async function loadAnalytics() {
      setLoading(true);
      try {
        const meRes = await fetch("/api/v1/auth/me");
        if (meRes.status === 401) {
          router.push("/login?returnUrl=/analyst");
          return;
        }
        const meJson = await meRes.json();
        const platformRole = meJson?.data?.user?.platformRole;
        if (!platformRole) {
          setForbidden(true);
          setLoading(false);
          return;
        }

        const [dashRes, evRes, commRes, aiRes, msgRes] = await Promise.all([
          fetch("/api/v1/admin/dashboard"),
          fetch("/api/v1/admin/events?limit=80"),
          fetch("/api/v1/admin/reports/commerce"),
          fetch("/api/v1/admin/reports/ai"),
          fetch("/api/v1/admin/reports/messaging"),
        ]);

        if (dashRes.status === 403 || dashRes.status === 401) {
          setForbidden(true);
          setLoading(false);
          return;
        }

        const [dashJson, evJson, commJson, aiJson, msgJson] = await Promise.all([
          dashRes.json(),
          evRes.json(),
          commRes.json(),
          aiRes.json(),
          msgRes.json(),
        ]);

        if (dashJson?.success) setMetrics(dashJson.data);
        if (evJson?.success) setEventsList(evJson.data?.events || []);
        if (commJson?.success) setCommerceReport(commJson.data);
        if (aiJson?.success) setAiReport(aiJson.data);
        if (msgJson?.success) setMsgReport(msgJson.data);
      } catch (err) {
        console.error("Failed loading analyst BI data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F5EFEA] flex flex-col overflow-x-hidden" dir={direction}>
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#BC9368]/25 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#D5B490]">
              <BarChart3 className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{isAr ? "بوابة محلل البيانات والأداء (Analyst BI)" : "Platform Analyst Intelligence Center"}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              {isAr ? "تحليلات المنصة والمؤشرات المالية والفعاليات" : "Platform Analytics, Financial & Event Telemetry"}
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D0CD]/80">
              {isAr
                ? "مراقبة فورية لأداء العوالم الخمسة، تأكيدات الحضور، مبيعات التذاكر، استهلاك الـ AI، وتصدير التقارير."
                : "Live telemetry across all 5 occasion worlds, RSVPs, ticket revenue, AI usage, and UTF-8 CSV exports."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/v1/admin/reports/commerce?format=csv"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] text-xs font-black shadow hover:brightness-105 transition"
            >
              <Download className="w-4 h-4" />
              <span>{isAr ? "تصدير التقرير المالي CSV" : "Export Financial CSV"}</span>
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#BC9368]/40 bg-[#171411] text-xs font-bold text-[#E5E0DB] hover:border-[#BC9368]"
            >
              <span>{isAr ? "لوحة الإدارة" : "Admin Console"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center gap-3 text-[#D4D0CD]">
            <div className="w-8 h-8 border-2 border-[#BC9368] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">{isAr ? "جارٍ تحميل مؤشرات التحليل الحية..." : "Loading live BI telemetry..."}</span>
          </div>
        ) : forbidden ? (
          <div className="rounded-3xl border border-red-500/40 bg-red-950/20 p-8 text-center space-y-4 max-w-lg mx-auto">
            <ShieldAlert className="w-10 h-10 text-red-400 mx-auto" />
            <h2 className="text-lg font-bold text-white">
              {isAr ? "صلاحية محلل المنصة مطلوبة (ANALYST)" : "Platform Analyst Privilege Required"}
            </h2>
            <p className="text-xs sm:text-sm text-[#D4D0CD]">
              {isAr
                ? "هذه البوابة مخصصة لحسابات المحلل (ANALYST) ومدير المنصة (SUPER_ADMIN / ADMIN) فقط للحفاظ على خصوصية البيانات."
                : "Restricted strictly to Analyst and Platform Administrator roles."}
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#BC9368] text-[#0C0A0A] text-xs font-bold"
            >
              {isAr ? "الانتقال إلى لوحة المنظم" : "Go to Organizer Dashboard"}
            </Link>
          </div>
        ) : (
          <>
            {/* Navigation Sub-tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "overview" as const, labelAr: "نظرة عامة", labelEn: "KPI Overview" },
                { id: "events" as const, labelAr: `المناسبات (${eventsList.length})`, labelEn: `All Events (${eventsList.length})` },
                { id: "commerce" as const, labelAr: "المبيعات والفواتير", labelEn: "Commerce & Revenue" },
                { id: "ai" as const, labelAr: "الذكاء الاصطناعي والرسائل", labelEn: "AI & Messaging" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition cursor-pointer ${
                    activeTab === t.id
                      ? "bg-[#BC9368] text-[#0C0A0A] border-[#F4E8DB]"
                      : "bg-[#171411] text-[#D4D0CD] border-white/10 hover:border-[#BC9368]/50"
                  }`}
                >
                  {isAr ? t.labelAr : t.labelEn}
                </button>
              ))}
            </div>

            {activeTab === "overview" && metrics && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-[#BC9368]/30 bg-[#171411] p-5 space-y-1">
                  <div className="text-xs text-[#A8A29E] flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#BC9368]" />
                    <span>{isAr ? "إجمالي المنظمات" : "Organizations"}</span>
                  </div>
                  <div className="text-3xl font-black text-white">{metrics.organizations?.total ?? 0}</div>
                  <div className="text-[11px] text-emerald-400">
                    {isAr ? `نشطة: ${metrics.organizations?.active ?? 0}` : `Active: ${metrics.organizations?.active ?? 0}`}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#BC9368]/30 bg-[#171411] p-5 space-y-1">
                  <div className="text-xs text-[#A8A29E] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#BC9368]" />
                    <span>{isAr ? "إجمالي المناسبات" : "Total Events"}</span>
                  </div>
                  <div className="text-3xl font-black text-white">{metrics.events?.total ?? eventsList.length}</div>
                  <div className="text-[11px] text-[#D5B490]">{isAr ? "جميع القطاعات والعوالم" : "Across all categories"}</div>
                </div>

                <div className="rounded-2xl border border-[#BC9368]/30 bg-[#171411] p-5 space-y-1">
                  <div className="text-xs text-[#A8A29E] flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? "إجمالي قيمة التداولات (GMV)" : "Gross Merchandise Value"}</span>
                  </div>
                  <div className="text-3xl font-black text-[#D5B490]">
                    {((metrics.commerce?.totalRevenueMinor ?? 0) / 100).toLocaleString()} ر.س
                  </div>
                  <div className="text-[11px] text-[#A8A29E]">
                    {isAr ? `الطلبات المدفوعة: ${metrics.commerce?.paidOrders ?? 0}` : `Paid Orders: ${metrics.commerce?.paidOrders ?? 0}`}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#BC9368]/30 bg-[#171411] p-5 space-y-1">
                  <div className="text-xs text-[#A8A29E] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#BC9368]" />
                    <span>{isAr ? "عمليات الذكاء الاصطناعي" : "AI Generation Calls"}</span>
                  </div>
                  <div className="text-3xl font-black text-white">{metrics.ai?.totalUsages ?? 0}</div>
                  <div className="text-[11px] text-[#A8A29E]">
                    {isAr ? `الرسائل المرسلة: ${metrics.messaging?.totalRecipients ?? 0}` : `Messages: ${metrics.messaging?.totalRecipients ?? 0}`}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "events" && (
              <div className="rounded-2xl border border-[#BC9368]/25 bg-[#171411] overflow-x-auto">
                <table className="w-full text-start text-xs sm:text-sm min-w-[680px]">
                  <thead className="bg-[#110F0E] border-b border-white/10 text-[#D5B490]">
                    <tr>
                      <th className="p-3.5 text-start font-bold">{isAr ? "اسم المناسبة" : "Event Name"}</th>
                      <th className="p-3.5 text-start font-bold">{isAr ? "النوع" : "Type"}</th>
                      <th className="p-3.5 text-start font-bold">{isAr ? "المنظمة" : "Organization"}</th>
                      <th className="p-3.5 text-start font-bold">{isAr ? "الضيوف" : "Guests"}</th>
                      <th className="p-3.5 text-start font-bold">{isAr ? "الحالة" : "Status"}</th>
                      <th className="p-3.5 text-start font-bold">{isAr ? "معاينة" : "View"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {eventsList.map((ev) => (
                      <tr key={ev.id} className="hover:bg-white/[0.03]">
                        <td className="p-3.5 font-bold text-white">{ev.name}</td>
                        <td className="p-3.5 text-[#D5B490] font-mono text-xs">{ev.eventType}</td>
                        <td className="p-3.5 text-[#D4D0CD]">{ev.organizationName}</td>
                        <td className="p-3.5 font-semibold text-white">{ev.guestsCount ?? 0}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#BC9368]/15 text-[#D5B490] border border-[#BC9368]/30">
                            {ev.status}
                          </span>
                        </td>
                        <td className="p-3.5">
                          {ev.slug && (
                            <Link
                              href={`/e/${ev.slug}`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#BC9368] hover:text-white"
                            >
                              <span>{isAr ? "رابط الضيوف" : "Public Page"}</span>
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "commerce" && commerceReport && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-[#171411] p-4">
                    <div className="text-xs text-[#A8A29E]">{isAr ? "الإيراد الحقيقي المحصل" : "Real Settled Revenue"}</div>
                    <div className="text-2xl font-black text-emerald-400 mt-1">
                      {((commerceReport.realRevenueMinor ?? 0) / 100).toLocaleString()} ر.س
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#171411] p-4">
                    <div className="text-xs text-[#A8A29E]">{isAr ? "إيرادات الاختبار والمحاكاة" : "Sandbox Simulated Revenue"}</div>
                    <div className="text-2xl font-black text-[#D5B490] mt-1">
                      {((commerceReport.simulatedRevenueMinor ?? 0) / 100).toLocaleString()} ر.س
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#171411] p-4">
                    <div className="text-xs text-[#A8A29E]">{isAr ? "إجمالي الطلبات المسجلة" : "Total Recorded Orders"}</div>
                    <div className="text-2xl font-black text-white mt-1">{commerceReport.orders?.length ?? 0}</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "ai" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/10 bg-[#171411] p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#D5B490]">
                    <Sparkles className="w-4 h-4" />
                    <span>{isAr ? "ملخص الذكاء الاصطناعي" : "AI Concierge & Studio Telemetry"}</span>
                  </div>
                  <div className="text-2xl font-black text-white">
                    {aiReport?.totalRequests ?? metrics?.ai?.totalUsages ?? 0} {isAr ? "عملية توليد" : "Generations"}
                  </div>
                  <p className="text-xs text-[#A8A29E]">
                    {isAr ? "يشمل صياغة الدعوات والخلفيات والمحادثات الذكية عبر جميع المنظمات." : "Covers copywriting, creative assets & concierge flows."}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#171411] p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#D5B490]">
                    <MessageSquare className="w-4 h-4" />
                    <span>{isAr ? "ملخص قنوات الإرسال والواتساب" : "Messaging Dispatch Telemetry"}</span>
                  </div>
                  <div className="text-2xl font-black text-white">
                    {msgReport?.totalDispatched ?? metrics?.messaging?.totalRecipients ?? 0} {isAr ? "رسالة" : "Dispatches"}
                  </div>
                  <p className="text-xs text-[#A8A29E]">
                    {isAr ? "يشمل دعوات الضيوف وتنبيهات البريد والرسائل التجريبية." : "Covers email, SMS, and WhatsApp notification pipelines."}
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
