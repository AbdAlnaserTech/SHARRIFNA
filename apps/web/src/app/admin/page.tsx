"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BRAND_PALETTE } from "@sharrifna/shared";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Alert, Button, Badge } from "@sharrifna/ui";
import { ShieldAlert, Activity, Server, ArrowLeft, RefreshCw, CheckCircle2 } from "lucide-react";

type AdminTab = "dashboard" | "events" | "organizations" | "users" | "plans" | "ai_credits" | "reports" | "settings";

export default function AdminConsolePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [loading, setLoading] = useState(true);
  const [dashboardMetrics, setDashboardMetrics] = useState<any>(null);
  const [platformEvents, setPlatformEvents] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [aiAdjustments, setAiAdjustments] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Create User Modal States (Super Admin Unlimited Control)
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    fullName: "",
    email: "",
    password: "",
    platformRole: "",
    organizationRole: "ORGANIZER",
  });
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // Modal States
  const [selectedOrgForAdjustment, setSelectedOrgForAdjustment] = useState<any | null>(null);
  const [adjustmentAmount, setAdjustmentAmount] = useState<string>("");
  const [adjustmentReason, setAdjustmentReason] = useState<string>("");
  const [isSubmittingAdjustment, setIsSubmittingAdjustment] = useState(false);

  const [selectedOrgForStatus, setSelectedOrgForStatus] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState<string>("ACTIVE");
  const [statusReason, setStatusReason] = useState<string>("");
  const [isSubmittingStatus, setIsSubmittingStatus] = useState(false);

  const [selectedOrgForPlan, setSelectedOrgForPlan] = useState<any | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [isSubmittingPlan, setIsSubmittingPlan] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    fetchInitialData();
  }, [activeTab]);

  async function fetchInitialData() {
    setLoading(true);
    setErrorMessage(null);
    try {
      const endpoints: Record<AdminTab, string> = {
        dashboard: "/api/v1/admin/dashboard",
        events: "/api/v1/admin/events?limit=100",
        organizations: "/api/v1/admin/organizations",
        users: "/api/v1/admin/users",
        plans: "/api/v1/admin/plans",
        ai_credits: "/api/v1/admin/ai-credits/adjustments",
        settings: "/api/v1/admin/settings",
        reports: "/api/v1/admin/dashboard",
      };

      const res = await fetch(endpoints[activeTab] || "/api/v1/admin/dashboard");
      if (res.status === 401) {
        router.push("/login?callbackUrl=/admin");
        return;
      }

      const json = await res.json();
      if (!res.ok && (json.error?.code === "UNAUTHORIZED" || res.status === 401)) {
        router.push("/login?callbackUrl=/admin");
        return;
      }

      if (activeTab === "dashboard" || activeTab === "reports") {
        if (json.success) setDashboardMetrics(json.data);
        else setErrorMessage(json.error?.message || "فشل تحميل مؤشرات المنصة");
      } else if (activeTab === "events") {
        if (json.success) setPlatformEvents(json.data?.events || []);
        else setErrorMessage(json.error?.message || "فشل تحميل مناسبات المنصة");
      } else if (activeTab === "organizations") {
        if (json.success) setOrganizations(json.data.organizations || []);
        else setErrorMessage(json.error?.message || "فشل تحميل المنظمات");
      } else if (activeTab === "users") {
        if (json.success) setUsers(json.data.users || []);
        else setErrorMessage(json.error?.message || "فشل تحميل المستخدمين");
      } else if (activeTab === "plans") {
        if (json.success) setPlans(json.data || []);
        else setErrorMessage(json.error?.message || "فشل تحميل الباقات");
      } else if (activeTab === "ai_credits") {
        if (json.success) setAiAdjustments(json.data || []);
        else setErrorMessage(json.error?.message || "فشل تحميل سجل الرصيد");
      } else if (activeTab === "settings") {
        if (json.success) setSettings(json.data || []);
        else setErrorMessage(json.error?.message || "فشل تحميل إعدادات المنصة");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  }

  // Handle AI Credit Adjustment
  async function handleAdjustAICredits(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrgForAdjustment) return;
    setIsSubmittingAdjustment(true);
    setModalError(null);
    try {
      const res = await fetch(`/api/v1/admin/organizations/${selectedOrgForAdjustment.id}/ai-credits/adjust`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseInt(adjustmentAmount, 10),
          reason: adjustmentReason,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setSelectedOrgForAdjustment(null);
        setAdjustmentAmount("");
        setAdjustmentReason("");
        setModalError(null);
        fetchInitialData();
      } else {
        setModalError(json.error?.message || "فشل تعديل الرصيد");
      }
    } catch (err: any) {
      setModalError(err.message || "فشل الاتصال بالخادم");
    } finally {
      setIsSubmittingAdjustment(false);
    }
  }

  // Handle Organization Status Change
  async function handleUpdateOrgStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrgForStatus) return;
    setIsSubmittingStatus(true);
    setModalError(null);
    try {
      const res = await fetch(`/api/v1/admin/organizations/${selectedOrgForStatus.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          reason: statusReason,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setSelectedOrgForStatus(null);
        setStatusReason("");
        setModalError(null);
        fetchInitialData();
      } else {
        setModalError(json.error?.message || "فشل تحديث الحالة");
      }
    } catch (err: any) {
      setModalError(err.message || "فشل الاتصال بالخادم");
    } finally {
      setIsSubmittingStatus(false);
    }
  }

  // Handle Plan Assignment
  async function handleAssignPlan(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrgForPlan || !selectedPlanId) return;
    setIsSubmittingPlan(true);
    setModalError(null);
    try {
      const res = await fetch(`/api/v1/admin/organizations/${selectedOrgForPlan.id}/subscription`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: selectedPlanId }),
      });
      const json = await res.json();
      if (json.success) {
        setSelectedOrgForPlan(null);
        setSelectedPlanId("");
        setModalError(null);
        fetchInitialData();
      } else {
        setModalError(json.error?.message || "فشل تعيين الباقة");
      }
    } catch (err: any) {
      setModalError(err.message || "فشل الاتصال بالخادم");
    } finally {
      setIsSubmittingPlan(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col font-sans">
      {/* Platform Admin Top Header */}
      <header className="bg-[#0C0A0A] border-b border-[#333130] px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-4 space-x-reverse">
          <BrandLogo variant="horizontal" width={130} height={34} />
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#BC9368]/20 text-[#D5B490] border border-[#BC9368]/30 font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[#BC9368]" />
            <span>Platform Admin Console</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/analyst"
            className="flex items-center gap-1.5 text-emerald-300 hover:text-white transition-colors py-1.5 px-3 rounded-lg border border-emerald-500/40 bg-emerald-950/30"
          >
            <span>📊 مركز المحلل (BI)</span>
          </Link>
          <Link
            href="/events/new"
            className="flex items-center gap-1.5 text-[#0C0A0A] font-bold bg-[#BC9368] hover:bg-[#D5B490] transition-colors py-1.5 px-3 rounded-lg"
          >
            <span>✨ إنشاء فعالية مفتوحة</span>
          </Link>
          <Link
            href="/admin/health"
            className="flex items-center gap-1.5 text-[#D4D0CD] hover:text-[#34C759] transition-colors py-1.5 px-3 rounded-lg border border-[#3A3837] hover:border-[#34C759]/50 bg-[#1B1B1B]"
          >
            <Activity className="w-3.5 h-3.5 text-[#34C759]" />
            <span>مراقبة السلامة (Health)</span>
          </Link>
          <Link
            href="/admin/providers"
            className="flex items-center gap-1.5 text-[#D4D0CD] hover:text-[#BC9368] transition-colors py-1.5 px-3 rounded-lg border border-[#3A3837] hover:border-[#BC9368]/50 bg-[#1B1B1B]"
          >
            <Server className="w-3.5 h-3.5 text-[#BC9368]" />
            <span>حالة المزودين (Providers)</span>
          </Link>
          <Link
            href="/dashboard"
            className="text-[#D4D0CD] hover:text-[#FFFFFF] transition-colors py-1.5 px-3 rounded-lg border border-[#3A3837] hover:border-[#BC9368]"
          >
            ← العودة للمنصة
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar / Horizontal Mobile Pill Bar */}
        <nav className="w-full md:w-64 bg-[#0C0A0A]/60 border-b md:border-b-0 md:border-l border-[#333130] p-3 md:p-4 flex flex-row md:flex-col gap-1.5 md:gap-1 overflow-x-auto md:overflow-visible">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              activeTab === "dashboard"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            📊 نظرة عامة ومؤشرات
          </button>
          <button
            onClick={() => setActiveTab("events")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              activeTab === "events"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            🗓️ كافة المناسبات والفعاليات
          </button>
          <button
            onClick={() => setActiveTab("organizations")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              activeTab === "organizations"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            🏢 المنظمات والمشتركون
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              activeTab === "users"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            👥 المستخدمون والصلاحيات
          </button>
          <button
            onClick={() => setActiveTab("plans")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              activeTab === "plans"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            💎 الباقات والميزات (Catalog)
          </button>
          <button
            onClick={() => setActiveTab("ai_credits")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              activeTab === "ai_credits"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            ⚡ سجل رصيد الذكاء الاصطناعي
          </button>
          <button
            onClick={() => setActiveTab("reports")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              activeTab === "reports"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            📈 التقارير التشغيلية والمالية
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              activeTab === "settings"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            ⚙️ إعدادات المنصة وحالات الطوارئ
          </button>
        </nav>

        {/* Workspace Body */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-sm flex items-center justify-between">
              <span>⚠️ {errorMessage}</span>
              <button onClick={() => setErrorMessage(null)} className="text-red-400 hover:text-red-200">
                ✕
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3 text-[#D4D0CD]">
              <div className="w-8 h-8 border-2 border-[#BC9368] border-t-transparent rounded-full animate-spin" />
              <span>جاري تحميل بيانات المنصة...</span>
            </div>
          ) : (
            <>
              {/* TAB 1: DASHBOARD METRICS */}
              {activeTab === "dashboard" && dashboardMetrics && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">المؤشرات الحيوية للمنصة</h1>
                    <p className="text-sm text-[#D4D0CD]">نظرة تشغيلية ومالية شاملة لجميع فعاليات ومستخدمي إنفايليكس</p>
                  </div>

                  {/* KPI Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-[#252322] border border-[#3A3837] rounded-xl p-5">
                      <span className="text-xs text-[#D4D0CD] block mb-1">إجمالي المنظمات المسجلة</span>
                      <div className="text-3xl font-bold text-[#FFFFFF]">{dashboardMetrics.organizations?.total || 0}</div>
                      <div className="mt-2 text-xs flex space-x-3 space-x-reverse">
                        <span className="text-emerald-400 font-medium">
                          نشطة: {dashboardMetrics.organizations?.active || 0}
                        </span>
                        {dashboardMetrics.organizations?.suspended > 0 && (
                          <span className="text-red-400 font-medium">
                            معلقة: {dashboardMetrics.organizations?.suspended}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bg-[#252322] border border-[#3A3837] rounded-xl p-5">
                      <span className="text-xs text-[#D4D0CD] block mb-1">حجم التداولات الإجمالي (GMV)</span>
                      <div className="text-3xl font-bold" style={{ color: BRAND_PALETTE.LIGHT_GOLD }}>
                        {((dashboardMetrics.commerce?.gmvMinor || 0) / 100).toLocaleString("ar-SA")} ر.س
                      </div>
                      <span className="text-xs text-[#D4D0CD] mt-2 block">
                        رسوم منصة إنفايليكس (5%):{" "}
                        <strong className="text-emerald-400">
                          {((dashboardMetrics.commerce?.platformFeesMinor || 0) / 100).toLocaleString("ar-SA")} ر.س
                        </strong>
                      </span>
                    </div>

                    <div className="bg-[#252322] border border-[#3A3837] rounded-xl p-5">
                      <span className="text-xs text-[#D4D0CD] block mb-1">الفعاليات والتذاكر</span>
                      <div className="text-3xl font-bold text-[#FFFFFF]">{dashboardMetrics.events?.total || 0}</div>
                      <span className="text-xs text-[#D4D0CD] mt-2 block">
                        إجمالي التذاكر الصادرة: {dashboardMetrics.commerce?.totalTickets || 0}
                      </span>
                    </div>

                    <div className="bg-[#252322] border border-[#3A3837] rounded-xl p-5">
                      <span className="text-xs text-[#D4D0CD] block mb-1">المستخدمون المسجلون</span>
                      <div className="text-2xl font-bold text-[#FFFFFF]">{dashboardMetrics.users?.total || 0}</div>
                    </div>

                    <div className="bg-[#252322] border border-[#3A3837] rounded-xl p-5">
                      <span className="text-xs text-[#D4D0CD] block mb-1">الرسائل والإشعارات الصادرة</span>
                      <div className="text-2xl font-bold text-[#FFFFFF]">{dashboardMetrics.messaging?.totalRecipients || 0}</div>
                    </div>

                    <div className="bg-[#252322] border border-[#3A3837] rounded-xl p-5">
                      <span className="text-xs text-[#D4D0CD] block mb-1">استدعاءات استوديو الذكاء الاصطناعي</span>
                      <div className="text-2xl font-bold text-[#FFFFFF]">{dashboardMetrics.ai?.totalInvocations || 0}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 1B: ALL PLATFORM EVENTS (SUPER ADMIN UNLOCKED) */}
              {activeTab === "events" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1 className="text-2xl font-bold mb-1">كافة المناسبات والفعاليات بالمنصة</h1>
                      <p className="text-sm text-[#D4D0CD]">وصول مباشر بدون قيود لجميع المناسبات واستوديو التصميم وبوابات الدخول</p>
                    </div>
                    <Link
                      href="/events/new"
                      className="px-4 py-2 rounded-xl bg-[#BC9368] text-[#0C0A0A] text-xs font-bold hover:bg-[#D5B490]"
                    >
                      + إنشاء مناسبة جديدة
                    </Link>
                  </div>

                  <div className="bg-[#252322] border border-[#3A3837] rounded-xl overflow-x-auto">
                    <table className="w-full text-right text-sm min-w-[700px]">
                      <thead className="bg-[#1F1D1D] text-[#D4D0CD] border-b border-[#3A3837]">
                        <tr>
                          <th className="p-4 font-semibold">المناسبة</th>
                          <th className="p-4 font-semibold">النوع</th>
                          <th className="p-4 font-semibold">المنظمة</th>
                          <th className="p-4 font-semibold">الضيوف</th>
                          <th className="p-4 font-semibold">إجراءات مباشرة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#3A3837]">
                        {platformEvents.map((ev) => (
                          <tr key={ev.id} className="hover:bg-[#2C2A29]">
                            <td className="p-4 font-bold text-white">{ev.name}</td>
                            <td className="p-4 text-[#D5B490] font-mono text-xs">{ev.eventType}</td>
                            <td className="p-4 text-[#D4D0CD]">{ev.organizationName}</td>
                            <td className="p-4">{ev.guestsCount ?? 0}</td>
                            <td className="p-4 flex flex-wrap gap-2">
                              <Link
                                href={`/events/${ev.id}`}
                                className="text-xs px-2.5 py-1.5 rounded bg-[#BC9368]/20 text-[#D5B490] border border-[#BC9368]/40 hover:bg-[#BC9368] hover:text-[#0C0A0A] font-bold transition"
                              >
                                الاستوديو والتعديل
                              </Link>
                              <Link
                                href={`/events/${ev.id}/gate`}
                                className="text-xs px-2.5 py-1.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25 font-bold transition"
                              >
                                بوابة المسح QR
                              </Link>
                              {ev.slug && (
                                <Link
                                  href={`/e/${ev.slug}`}
                                  className="text-xs px-2.5 py-1.5 rounded bg-[#3A3837] text-white hover:bg-[#4A4746] font-bold transition"
                                >
                                  صفحة الضيوف ↗
                                </Link>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: ORGANIZATIONS */}
              {activeTab === "organizations" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-bold mb-1">إدارة المنظمات والمشتركين</h1>
                      <p className="text-sm text-[#D4D0CD]">عرض حالة المنظمات، باقاتها النشطة، والتحكم بالرصيد والحالة</p>
                    </div>
                  </div>

                  <div className="bg-[#252322] border border-[#3A3837] rounded-xl overflow-hidden">
                    <table className="w-full text-right text-sm">
                      <thead className="bg-[#1F1D1D] text-[#D4D0CD] border-b border-[#3A3837]">
                        <tr>
                          <th className="p-4 font-semibold">اسم المنظمة</th>
                          <th className="p-4 font-semibold">الحالة</th>
                          <th className="p-4 font-semibold">الباقة الحالية</th>
                          <th className="p-4 font-semibold">رصيد الذكاء الاصطناعي</th>
                          <th className="p-4 font-semibold">الفعاليات</th>
                          <th className="p-4 font-semibold">إجراءات الإدارة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#3A3837]">
                        {organizations.map((org) => (
                          <tr key={org.id} className="hover:bg-[#2C2A29] transition-colors">
                            <td className="p-4 font-medium text-[#FFFFFF]">
                              {org.name}
                              <span className="block text-xs text-[#8A8786] font-mono">{org.slug}</span>
                            </td>
                            <td className="p-4">
                              <span
                                className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                                  org.status === "ACTIVE"
                                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                    : "bg-red-500/20 text-red-400 border border-red-500/30"
                                }`}
                              >
                                {org.status === "ACTIVE" ? "نشط" : "معلق"}
                              </span>
                            </td>
                            <td className="p-4 text-[#D5B490]">
                              {org.activePlan ? org.activePlan.name : "اقتصادي (افتراضي)"}
                            </td>
                            <td className="p-4 font-semibold">{org.aiCreditBalance} نقطة</td>
                            <td className="p-4">{org.eventsCount}</td>
                            <td className="p-4 space-x-2 space-x-reverse">
                              <button
                                onClick={() => setSelectedOrgForAdjustment(org)}
                                className="text-xs px-2.5 py-1.5 rounded bg-[#BC9368]/20 text-[#D5B490] hover:bg-[#BC9368]/30 border border-[#BC9368]/40"
                              >
                                تعديل الرصيد
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedOrgForStatus(org);
                                  setNewStatus(org.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE");
                                }}
                                className={`text-xs px-2.5 py-1.5 rounded border ${
                                  org.status === "ACTIVE"
                                    ? "bg-red-500/20 text-red-300 border-red-500/40 hover:bg-red-500/30"
                                    : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
                                }`}
                              >
                                {org.status === "ACTIVE" ? "تعليق" : "تفعيل"}
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedOrgForPlan(org);
                                  if (plans.length > 0) setSelectedPlanId(plans[0].id);
                                }}
                                className="text-xs px-2.5 py-1.5 rounded bg-[#3A3837] text-[#FFFFFF] hover:bg-[#4A4746]"
                              >
                                تعيين باقة
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: USERS */}
              {activeTab === "users" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1 className="text-2xl font-bold mb-1">إدارة المستخدمين والصلاحيات</h1>
                      <p className="text-sm text-[#D4D0CD]">عرض وإنشاء حسابات المستخدمين وصلاحيات الإدارة والتحليل والموظفين</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCreateUserModal(true)}
                      className="px-4 py-2 rounded-xl bg-[#BC9368] text-[#0C0A0A] text-xs font-bold hover:bg-[#D5B490] cursor-pointer"
                    >
                      + إنشاء حساب مستخدم / محلل / أدمن
                    </button>
                  </div>

                  <div className="bg-[#252322] border border-[#3A3837] rounded-xl overflow-hidden">
                    <table className="w-full text-right text-sm">
                      <thead className="bg-[#1F1D1D] text-[#D4D0CD] border-b border-[#3A3837]">
                        <tr>
                          <th className="p-4 font-semibold">الاسم الكامل</th>
                          <th className="p-4 font-semibold">البريد الإلكتروني</th>
                          <th className="p-4 font-semibold">رتبة الإدارة (Platform Role)</th>
                          <th className="p-4 font-semibold">تاريخ التسجيل</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#3A3837]">
                        {users.map((u) => (
                          <tr key={u.id} className="hover:bg-[#2C2A29]">
                            <td className="p-4 font-medium text-[#FFFFFF]">{u.fullName}</td>
                            <td className="p-4 text-[#D4D0CD]">{u.email}</td>
                            <td className="p-4">
                              {u.platformRole ? (
                                <span className="text-xs px-2.5 py-1 rounded-full bg-[#BC9368]/20 text-[#D5B490] border border-[#BC9368]/40 font-semibold">
                                  {u.platformRole}
                                </span>
                              ) : (
                                <span className="text-xs text-[#8A8786]">مستخدم عادي (لا توجد صلاحية منصة)</span>
                              )}
                            </td>
                            <td className="p-4 text-xs text-[#8A8786]">
                              {new Date(u.createdAt).toLocaleDateString("ar-SA")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 4: PLANS CATALOG */}
              {activeTab === "plans" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">كتالوج الباقات والميزات المعتمدة</h1>
                    <p className="text-sm text-[#D4D0CD]">
                      الباقات المعتمدة لقطاع الأفراد (B2C) والشركات (B2B) مع مصفوفة الصلاحيات المطبقة برمجياً
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {plans.map((p) => (
                      <div
                        key={p.id}
                        className="bg-[#252322] border border-[#3A3837] rounded-xl p-5 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs px-2 py-0.5 rounded bg-[#BC9368]/20 text-[#D5B490] font-mono">
                              {p.code}
                            </span>
                            <span className="text-xs text-[#8A8786]">{p.audienceType}</span>
                          </div>
                          <h2 className="text-lg font-bold text-[#FFFFFF] mb-1">{p.name}</h2>
                          <p className="text-xs text-[#D4D0CD] mb-4 min-h-[36px]">{p.description}</p>
                          <div className="text-2xl font-bold mb-4" style={{ color: BRAND_PALETTE.PRIMARY_GOLD }}>
                            {p.priceMinor ? `${p.priceMinor / 100} ر.س` : "مخصص (Custom)"}
                          </div>

                          <div className="space-y-1.5 border-t border-[#3A3837] pt-3 text-xs text-[#D4D0CD]">
                            {p.entitlements?.slice(0, 5).map((e: any) => (
                              <div key={e.id} className="flex justify-between">
                                <span className="text-[#8A8786]">{e.featureKey}</span>
                                <span className="font-medium text-[#FFFFFF]">
                                  {e.valueType === "BOOLEAN"
                                    ? e.booleanValue
                                      ? "مشمول ✓"
                                      : "غير مشمول ✗"
                                    : e.integerValue}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: AI CREDITS LEDGER */}
              {activeTab === "ai_credits" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">سجل تعديلات رصيد الذكاء الاصطناعي</h1>
                    <p className="text-sm text-[#D4D0CD]">
                      سجل تدقيق غير قابل للتعديل يوثق جميع التعديلات اليدوية لرصيد المشتركين
                    </p>
                  </div>

                  <div className="bg-[#252322] border border-[#3A3837] rounded-xl overflow-hidden">
                    <table className="w-full text-right text-sm">
                      <thead className="bg-[#1F1D1D] text-[#D4D0CD] border-b border-[#3A3837]">
                        <tr>
                          <th className="p-4 font-semibold">المنظمة</th>
                          <th className="p-4 font-semibold">مقدار التعديل</th>
                          <th className="p-4 font-semibold">الرصيد قبل / بعد</th>
                          <th className="p-4 font-semibold">السبب</th>
                          <th className="p-4 font-semibold">المسؤول</th>
                          <th className="p-4 font-semibold">التاريخ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#3A3837]">
                        {aiAdjustments.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-[#8A8786]">
                              لا توجد تسويات يدوية مسجلة حتى الآن
                            </td>
                          </tr>
                        ) : (
                          aiAdjustments.map((a) => (
                            <tr key={a.id} className="hover:bg-[#2C2A29]">
                              <td className="p-4 font-medium">{a.organization?.name || a.organizationId}</td>
                              <td className="p-4 font-bold">
                                <span className={a.amount > 0 ? "text-emerald-400" : "text-red-400"}>
                                  {a.amount > 0 ? `+${a.amount}` : a.amount}
                                </span>
                              </td>
                              <td className="p-4 text-xs font-mono">
                                {a.balanceBefore} → {a.balanceAfter}
                              </td>
                              <td className="p-4 text-xs text-[#D4D0CD]">{a.reason}</td>
                              <td className="p-4 text-xs text-[#D5B490]">{a.adminUser?.fullName || "Admin"}</td>
                              <td className="p-4 text-xs text-[#8A8786]">
                                {new Date(a.createdAt).toLocaleString("ar-SA")}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 6: OPERATIONAL REPORTS */}
              {activeTab === "reports" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">التقارير التشغيلية والتصدير</h1>
                    <p className="text-sm text-[#D4D0CD]">تصدير كشوفات العمليات والتذاكر بصيغة CSV</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-[#252322] border border-[#3A3837] rounded-xl p-5 flex flex-col justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-[#FFFFFF] mb-2">تقرير العمليات والتذاكر</h2>
                        <p className="text-xs text-[#D4D0CD] mb-4">
                          كشف مفصل بجميع عمليات شراء التذاكر مع تفاصيل المشتري وقيمة المعاملة وتاريخها
                        </p>
                      </div>
                      <a
                        href="/api/v1/admin/reports/commerce?format=csv"
                        download
                        className="w-full text-center py-2.5 rounded-lg bg-[#BC9368] text-[#1B1B1B] font-semibold text-sm hover:bg-[#D5B490] transition-colors"
                      >
                        📥 تصدير ملف CSV
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 7: PLATFORM SETTINGS */}
              {activeTab === "settings" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">إعدادات المنصة وحالات الطوارئ</h1>
                    <p className="text-sm text-[#D4D0CD]">التحكم المركزي في معايير التشغيل ومفاتيح الطوارئ العامة</p>
                  </div>

                  <div className="bg-[#252322] border border-[#3A3837] rounded-xl p-6 space-y-4">
                    {settings.length === 0 ? (
                      <div className="text-sm text-[#8A8786]">
                        جميع الإعدادات تعمل بالوضع التشغيلي الافتراضي ولا توجد رايات طوارئ نشطة.
                      </div>
                    ) : (
                      settings.map((s) => (
                        <div key={s.id} className="flex items-center justify-between border-b border-[#3A3837] pb-3">
                          <div>
                            <span className="font-mono text-sm text-[#FFFFFF] font-semibold">{s.key}</span>
                            <span className="block text-xs text-[#8A8786]">{s.description}</span>
                          </div>
                          <span className="text-sm font-mono bg-[#1B1B1B] px-3 py-1 rounded border border-[#3A3837]">
                            {s.value}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* MODAL 1: AI CREDIT ADJUSTMENT */}
      {selectedOrgForAdjustment && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-[#252322] border border-[#3A3837] rounded-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#FFFFFF]">
              تعديل رصيد الذكاء الاصطناعي — {selectedOrgForAdjustment.name}
            </h2>
            <div className="p-3 rounded-lg bg-[#1B1B1B] text-xs text-[#D4D0CD]">
              الرصيد الحالي:{" "}
              <strong className="text-[#D5B490]">{selectedOrgForAdjustment.aiCreditBalance} نقطة</strong>
            </div>

            {modalError && (
              <Alert variant="danger">
                {modalError}
              </Alert>
            )}

            <form onSubmit={handleAdjustAICredits} className="space-y-4">
              <div>
                <label className="block text-xs text-[#D4D0CD] mb-1">
                  مقدار التعديل (موجب للإضافة، سالب للخصم)
                </label>
                <input
                  type="number"
                  required
                  value={adjustmentAmount}
                  onChange={(e) => setAdjustmentAmount(e.target.value)}
                  placeholder="مثال: 50 أو -20"
                  className="w-full bg-[#1B1B1B] border border-[#3A3837] rounded-lg px-3 py-2 text-sm text-left focus:border-[#BC9368] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#D4D0CD] mb-1">سبب التعديل (إلزامي للتوثيق والتدقيق)</label>
                <textarea
                  required
                  rows={3}
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  placeholder="مثال: ترقية يدوية بناء على طلب دعم رقم #429"
                  className="w-full bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3 text-sm focus:border-[#BC9368] outline-none"
                />
              </div>

              <div className="flex space-x-3 space-x-reverse pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingAdjustment}
                  className="flex-1 py-2.5 rounded-lg bg-[#BC9368] text-[#1B1B1B] font-semibold text-sm hover:bg-[#D5B490] transition-colors disabled:opacity-50"
                >
                  {isSubmittingAdjustment ? "جاري التعديل..." : "تأكيد التعديل"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrgForAdjustment(null);
                    setModalError(null);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-[#3A3837] text-sm text-[#D4D0CD] hover:text-[#FFFFFF]"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ORG STATUS (SUSPEND/ACTIVATE) */}
      {selectedOrgForStatus && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-[#252322] border border-[#3A3837] rounded-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#FFFFFF]">تغيير حالة المنظمة — {selectedOrgForStatus.name}</h2>

            {modalError && (
              <Alert variant="danger">
                {modalError}
              </Alert>
            )}

            <form onSubmit={handleUpdateOrgStatus} className="space-y-4">
              <div>
                <label className="block text-xs text-[#D4D0CD] mb-1">الحالة المستهدفة</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-[#1B1B1B] border border-[#3A3837] rounded-lg px-3 py-2 text-sm focus:border-[#BC9368] outline-none"
                >
                  <option value="ACTIVE">نشط (ACTIVE)</option>
                  <option value="SUSPENDED">معلق (SUSPENDED)</option>
                  <option value="CLOSED">مغلق نهائياً (CLOSED)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#D4D0CD] mb-1">سبب الإجراء (إلزامي للتدقيق)</label>
                <textarea
                  required
                  rows={3}
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  placeholder="سبب تعليق أو تفعيل حساب المنظمة..."
                  className="w-full bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3 text-sm focus:border-[#BC9368] outline-none"
                />
              </div>

              <div className="flex space-x-3 space-x-reverse pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingStatus}
                  className="flex-1 py-2.5 rounded-lg bg-red-600 text-white font-semibold text-sm hover:bg-red-500 transition-colors disabled:opacity-50"
                >
                  {isSubmittingStatus ? "جاري الحفظ..." : "تأكيد تغيير الحالة"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrgForStatus(null);
                    setModalError(null);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-[#3A3837] text-sm text-[#D4D0CD] hover:text-[#FFFFFF]"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ASSIGN PLAN */}
      {selectedOrgForPlan && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-[#252322] border border-[#3A3837] rounded-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#FFFFFF]">تعيين باقة للمنظمة — {selectedOrgForPlan.name}</h2>

            {modalError && (
              <Alert variant="danger">
                {modalError}
              </Alert>
            )}

            <form onSubmit={handleAssignPlan} className="space-y-4">
              <div>
                <label className="block text-xs text-[#D4D0CD] mb-1">اختر الباقة</label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => setSelectedPlanId(e.target.value)}
                  className="w-full bg-[#1B1B1B] border border-[#3A3837] rounded-lg px-3 py-2 text-sm focus:border-[#BC9368] outline-none"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3 space-x-reverse pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingPlan}
                  className="flex-1 py-2.5 rounded-lg bg-[#BC9368] text-[#1B1B1B] font-semibold text-sm hover:bg-[#D5B490] transition-colors disabled:opacity-50"
                >
                  {isSubmittingPlan ? "جاري التعيين..." : "تأكيد تعيين الباقة"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrgForPlan(null);
                    setModalError(null);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-[#3A3837] text-sm text-[#D4D0CD] hover:text-[#FFFFFF]"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: CREATE PLATFORM / ORG USER */}
      {showCreateUserModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-[#252322] border border-[#BC9368]/40 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#FFFFFF]">إنشاء حساب مستخدم أو محلل أو مدير جديد</h2>

            {modalError && <Alert variant="danger">{modalError}</Alert>}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setIsCreatingUser(true);
                setModalError(null);
                try {
                  const res = await fetch("/api/v1/admin/users", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...newUserForm,
                      platformRole: newUserForm.platformRole || null,
                    }),
                  });
                  const json = await res.json();
                  if (json.success) {
                    setShowCreateUserModal(false);
                    setNewUserForm({ fullName: "", email: "", password: "", platformRole: "", organizationRole: "ORGANIZER" });
                    fetchInitialData();
                  } else {
                    setModalError(json.error?.message || "فشل إنشاء الحساب");
                  }
                } catch (err: any) {
                  setModalError(err.message || "خطأ في الاتصال بالخادم");
                } finally {
                  setIsCreatingUser(false);
                }
              }}
              className="space-y-3"
            >
              <input
                required
                type="text"
                placeholder="الاسم الكامل"
                value={newUserForm.fullName}
                onChange={(e) => setNewUserForm((f) => ({ ...f, fullName: e.target.value }))}
                className="w-full bg-[#1B1B1B] border border-[#3A3837] rounded-lg px-3 py-2 text-sm text-white"
              />
              <input
                required
                type="email"
                placeholder="البريد الإلكتروني"
                value={newUserForm.email}
                onChange={(e) => setNewUserForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full bg-[#1B1B1B] border border-[#3A3837] rounded-lg px-3 py-2 text-sm text-white"
              />
              <input
                required
                minLength={6}
                type="password"
                placeholder="كلمة المرور (6 أحرف فأكثر)"
                value={newUserForm.password}
                onChange={(e) => setNewUserForm((f) => ({ ...f, password: e.target.value }))}
                className="w-full bg-[#1B1B1B] border border-[#3A3837] rounded-lg px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newUserForm.platformRole}
                  onChange={(e) => setNewUserForm((f) => ({ ...f, platformRole: e.target.value }))}
                  className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="">بدون رتبة منصة (مستخدم عادي)</option>
                  <option value="ANALYST">ANALYST (محلل بيانات)</option>
                  <option value="SUPPORT">SUPPORT (دعم فني)</option>
                  <option value="ADMIN">ADMIN (مدير)</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN (صلاحية مطلقة)</option>
                </select>
                <select
                  value={newUserForm.organizationRole}
                  onChange={(e) => setNewUserForm((f) => ({ ...f, organizationRole: e.target.value }))}
                  className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="OWNER">OWNER (مالك المنظمة)</option>
                  <option value="ORGANIZER">ORGANIZER (منظم فعاليات)</option>
                  <option value="STAFF">STAFF (موظف بوابة QR)</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isCreatingUser}
                  className="flex-1 py-2.5 rounded-lg bg-[#BC9368] text-[#0C0A0A] font-bold text-sm cursor-pointer disabled:opacity-50"
                >
                  {isCreatingUser ? "جارٍ الإنشاء..." : "حفظ وإنشاء الحساب"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateUserModal(false);
                    setModalError(null);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-[#3A3837] text-sm text-[#D4D0CD]"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
