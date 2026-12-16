"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AI_PROVIDER_COST_BENCHMARKS,
  BRAND_PALETTE,
  DEFAULT_AI_SERVICE_COSTS,
  DEFAULT_AI_SERVICE_SPECS,
  DEFAULT_AI_TOPUP_PACKS,
  DEFAULT_LOW_CREDIT_THRESHOLD_PCT,
  DEFAULT_PLAN_MONTHLY_CREDITS,
  TAX_SETTING_KEYS,
  computeBusinessCircleProfitabilityStudy,
  computeInclusiveVatBreakdown,
  type AITopUpPack,
  type AIServiceKey,
  type BusinessCirclePlanCode,
} from "@sharrifna/shared";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Alert, Button, Badge } from "@sharrifna/ui";
import {
  ShieldAlert,
  Activity,
  Server,
  ArrowLeft,
  ArrowUpRight,
  RefreshCw,
  CheckCircle2,
  ReceiptText,
  Coins,
  Gift,
  TrendingUp,
  BarChart3,
  Plus,
  CalendarDays,
  Building2,
  Users,
  Layers,
  Settings,
  AlertTriangle,
  Download,
  Inbox,
} from "lucide-react";

type AdminTab = "dashboard" | "events" | "organizations" | "users" | "plans" | "ai_credits" | "reports" | "inquiries" | "settings";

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
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [vatRegistered, setVatRegistered] = useState<boolean>(false);
  const [companyTaxNumber, setCompanyTaxNumber] = useState<string>("");
  const [isSavingTaxSetting, setIsSavingTaxSetting] = useState<boolean>(false);
  const [taxFeedback, setTaxFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // AI Credits Governance & Profitability State (Tab 5)
  const [govServiceCosts, setGovServiceCosts] = useState<Record<AIServiceKey, number>>({
    ...DEFAULT_AI_SERVICE_COSTS,
  });
  const [govPlanQuotas, setGovPlanQuotas] = useState<Record<BusinessCirclePlanCode, number>>({
    ...DEFAULT_PLAN_MONTHLY_CREDITS,
  });
  const [govTopUpPacks, setGovTopUpPacks] = useState<AITopUpPack[]>(() =>
    DEFAULT_AI_TOPUP_PACKS.map((p) => ({ ...p }))
  );
  const [govThresholdPct, setGovThresholdPct] = useState<number>(DEFAULT_LOW_CREDIT_THRESHOLD_PCT);
  const [aiProfitabilityReport, setAiProfitabilityReport] = useState<any>(null);
  const [isSavingAiGovernance, setIsSavingAiGovernance] = useState<boolean>(false);
  const [aiGovFeedback, setAiGovFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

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
        inquiries: "/api/v1/admin/inquiries",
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

        try {
          const [govRes, orgsRes] = await Promise.all([
            fetch("/api/v1/admin/ai-credits/governance"),
            fetch("/api/v1/admin/organizations"),
          ]);
          const govJson = await govRes.json().catch(() => null);
          if (govJson?.success && govJson?.data) {
            setAiProfitabilityReport(govJson.data);
            const g = govJson.data.governance;
            if (g?.serviceCosts) setGovServiceCosts(g.serviceCosts);
            if (g?.planMonthlyCredits) setGovPlanQuotas(g.planMonthlyCredits);
            if (Array.isArray(g?.topUpPacks)) setGovTopUpPacks(g.topUpPacks);
            if (typeof g?.lowCreditThresholdPct === "number") {
              setGovThresholdPct(g.lowCreditThresholdPct);
            }
          }
          const orgsJson = await orgsRes.json().catch(() => null);
          if (orgsJson?.success && orgsJson?.data?.organizations) {
            setOrganizations(orgsJson.data.organizations);
          }
        } catch {
          // Non-blocking governance telemetry load
        }
      } else if (activeTab === "settings") {
        if (json.success) {
          const rows = Array.isArray(json.data) ? json.data : [];
          setSettings(rows);
          const vatRow = rows.find((s: any) => s.key === TAX_SETTING_KEYS.VAT_REGISTERED);
          const tinRow = rows.find((s: any) => s.key === TAX_SETTING_KEYS.COMPANY_TAX_NUMBER);
          setVatRegistered(vatRow?.value === "true" || vatRow?.value === "1");
          setCompanyTaxNumber(typeof tinRow?.value === "string" ? tinRow.value : "");
        } else {
          setErrorMessage(json.error?.message || "فشل تحميل إعدادات المنصة");
        }
      } else if (activeTab === "inquiries") {
        if (json.success) {
          setInquiries(json.data?.inquiries || []);
        } else {
          setErrorMessage(json.error?.message || "فشل تحميل طلبات التواصل وعروض الأسعار");
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateInquiryStatus(id: string, status: "NEW" | "IN_REVIEW" | "QUOTED" | "CLOSED") {
    try {
      const res = await fetch("/api/v1/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.success && json.data?.inquiry) {
        setInquiries((prev) => prev.map((q) => (q.id === id ? json.data.inquiry : q)));
      }
    } catch {
      // Ignore transient UI error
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

  // Handle Official Tax Registration Toggle (15% VAT)
  async function handleToggleVatRegistration(nextEnabled: boolean) {
    setIsSavingTaxSetting(true);
    setTaxFeedback(null);
    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: TAX_SETTING_KEYS.VAT_REGISTERED,
          value: nextEnabled ? "true" : "false",
          isPublic: true,
          description: "تفعيل النظام الضريبي وضريبة القيمة المضافة 15% عند تسجيل الشركة رسمياً",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setTaxFeedback({
          type: "error",
          text: json.error?.message || "تعذر تحديث حالة النظام الضريبي",
        });
        return;
      }

      if (nextEnabled) {
        await fetch("/api/v1/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            key: TAX_SETTING_KEYS.VAT_RATE_PERCENT,
            value: "15",
            isPublic: true,
            description: "نسبة ضريبة القيمة المضافة المعتمدة بالمملكة العربية السعودية (15%)",
          }),
        });
      }

      setVatRegistered(nextEnabled);
      setTaxFeedback({
        type: "success",
        text: nextEnabled
          ? "تم تفعيل النظام الضريبي (15%) — ستظهر عبارة «الأسعار شاملة ضريبة القيمة المضافة» وتفصيل الضريبة في الفواتير فوراً."
          : "تم ضبط المنصة على وضع ما قبل التسجيل الضريبي (ضريبة 0% وإخفاء شارة شمول الضريبة).",
      });
      fetchInitialData();
    } catch (err: any) {
      setTaxFeedback({ type: "error", text: err.message || "فشل الاتصال بالخادم" });
    } finally {
      setIsSavingTaxSetting(false);
    }
  }

  async function handleSaveTaxNumber(e: React.FormEvent) {
    e.preventDefault();
    setIsSavingTaxSetting(true);
    setTaxFeedback(null);
    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: TAX_SETTING_KEYS.COMPANY_TAX_NUMBER,
          value: companyTaxNumber.trim(),
          isPublic: true,
          description: "الرقم الضريبي للمنشأة الظاهر في الفواتير الإلكترونية (ZATCA TIN)",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setTaxFeedback({
          type: "error",
          text: json.error?.message || "تعذر حفظ الرقم الضريبي",
        });
        return;
      }
      setTaxFeedback({
        type: "success",
        text: "تم حفظ الرقم الضريبي بنجاح.",
      });
      fetchInitialData();
    } catch (err: any) {
      setTaxFeedback({ type: "error", text: err.message || "فشل الاتصال بالخادم" });
    } finally {
      setIsSavingTaxSetting(false);
    }
  }

  async function handleSaveAiGovernance(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setIsSavingAiGovernance(true);
    setAiGovFeedback(null);
    try {
      const res = await fetch("/api/v1/admin/ai-credits/governance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceCosts: govServiceCosts,
          planMonthlyCredits: govPlanQuotas,
          topUpPacks: govTopUpPacks.map((p) => ({
            ...p,
            priceMinor: Math.round(Number(p.priceSar) * 100),
          })),
          lowCreditThresholdPct: govThresholdPct,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setAiGovFeedback({
          type: "error",
          text: json.error?.message || "تعذر حفظ إعدادات رصيد وتكاليف الذكاء الاصطناعي",
        });
        return;
      }
      if (json.data?.report) {
        setAiProfitabilityReport((prev: any) => ({ ...(prev || {}), ...json.data.report }));
      }
      setAiGovFeedback({
        type: "success",
        text: "تم حفظ سياسة الرصيد وحصص الباقات وأسعار الشحن الإضافي وتحديث صلاحيات الباقات بنجاح.",
      });
    } catch (err: any) {
      setAiGovFeedback({ type: "error", text: err.message || "فشل الاتصال بالخادم" });
    } finally {
      setIsSavingAiGovernance(false);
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
            <BarChart3 className="w-3.5 h-3.5 text-emerald-300" />
            <span>مركز المحلل (BI)</span>
          </Link>
          <Link
            href="/events/new"
            className="flex items-center gap-1.5 text-[#0C0A0A] font-bold bg-[#BC9368] hover:bg-[#D5B490] transition-colors py-1.5 px-3 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إنشاء فعالية مفتوحة</span>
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
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "dashboard"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>نظرة عامة ومؤشرات</span>
          </button>
          <button
            onClick={() => setActiveTab("events")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "events"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <CalendarDays className="w-4 h-4 shrink-0" />
            <span>كافة المناسبات والفعاليات</span>
          </button>
          <button
            onClick={() => setActiveTab("organizations")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "organizations"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0" />
            <span>المنظمات والمشتركون</span>
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "users"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>المستخدمون والصلاحيات</span>
          </button>
          <button
            onClick={() => setActiveTab("plans")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "plans"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>الباقات والميزات (Catalog)</span>
          </button>
          <button
            onClick={() => setActiveTab("ai_credits")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "ai_credits"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <Coins className="w-4 h-4 shrink-0" />
            <span>سجل رصيد الذكاء الاصطناعي</span>
          </button>
          <button
            onClick={() => setActiveTab("reports")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "reports"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>التقارير التشغيلية والمالية</span>
          </button>
          <button
            onClick={() => setActiveTab("inquiries")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "inquiries"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <Inbox className="w-4 h-4 shrink-0" />
            <span>الاستفسارات وعروض الأسعار</span>
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`shrink-0 md:w-full whitespace-nowrap md:whitespace-normal text-right px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-2.5 ${
              activeTab === "settings"
                ? "bg-[#BC9368] text-[#1B1B1B] font-semibold"
                : "text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF]"
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>إعدادات المنصة وحالات الطوارئ</span>
          </button>
        </nav>

        {/* Workspace Body */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </span>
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
                                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded bg-[#3A3837] text-white hover:bg-[#4A4746] font-bold transition"
                                >
                                  <span>صفحة الضيوف</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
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

              {/* TAB 5: AI CREDITS GOVERNANCE, COST & PROFITABILITY */}
              {activeTab === "ai_credits" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="text-2xl font-bold mb-1">حوكمة رصيد الذكاء الاصطناعي وتكاليف التشغيل</h1>
                      <p className="text-sm text-[#D4D0CD]">
                        تعديل حصص الباقات، نقاط الخدمات، أسعار الرصيد الإضافي، متابعة الاستهلاك الفعلي وهامش الربح، ومنح الرصيد الترويجي
                      </p>
                    </div>
                    <Button
                      type="button"
                      data-testid="admin-save-ai-governance-btn"
                      disabled={isSavingAiGovernance}
                      onClick={() => handleSaveAiGovernance()}
                      className="bg-[#BC9368] text-[#1B1B1B] hover:bg-[#D5B490] font-bold text-xs px-5 py-2.5"
                    >
                      {isSavingAiGovernance ? "جاري الحفظ..." : "حفظ جميع إعدادات الرصيد والأسعار ✓"}
                    </Button>
                  </div>

                  {aiGovFeedback && (
                    <div
                      className={`p-3 rounded-xl text-xs border ${
                        aiGovFeedback.type === "success"
                          ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                          : "bg-red-950/40 border-red-500/40 text-red-300"
                      }`}
                    >
                      {aiGovFeedback.text}
                    </div>
                  )}

                  {/* 1. Plan Monthly Credits & Alert Threshold */}
                  <div
                    data-testid="admin-plan-credits-editor"
                    className="bg-[#252322] border border-[#3A3837] rounded-xl p-5 space-y-4"
                  >
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Coins className="w-4 h-4 text-[#BC9368]" />
                      <span>1. الرصيد الشهري المخصص لكل باقة (يتجدد شهرياً حتى للمشتركين سنوياً)</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      {(["CIRCLE_STARTER", "CIRCLE_GROWTH", "CIRCLE_ENTERPRISE"] as BusinessCirclePlanCode[]).map(
                        (code) => (
                          <div key={code} className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3 space-y-1.5">
                            <label className="block font-bold text-[#D5B490] font-mono">{code}</label>
                            <input
                              type="number"
                              min={10}
                              data-testid={`admin-plan-quota-input-${code}`}
                              value={govPlanQuotas[code]}
                              onChange={(e) =>
                                setGovPlanQuotas((prev) => ({
                                  ...prev,
                                  [code]: Math.max(10, parseInt(e.target.value || "0", 10) || 0),
                                }))
                              }
                              className="w-full px-3 py-1.5 rounded bg-[#252322] border border-[#3A3837] focus:border-[#BC9368] text-white font-mono"
                            />
                            <span className="text-[11px] text-[#8A8786] block">نقطة / شهر</span>
                          </div>
                        )
                      )}
                      <div className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3 space-y-1.5">
                        <label className="block font-bold text-amber-300">نسبة إشعار اقتراب النفاد (%)</label>
                        <input
                          type="number"
                          min={5}
                          max={50}
                          data-testid="admin-low-credit-threshold-input"
                          value={govThresholdPct}
                          onChange={(e) =>
                            setGovThresholdPct(Math.max(5, Math.min(50, parseInt(e.target.value || "20", 10) || 20)))
                          }
                          className="w-full px-3 py-1.5 rounded bg-[#252322] border border-[#3A3837] focus:border-[#BC9368] text-white font-mono"
                        />
                        <span className="text-[11px] text-[#8A8786] block">ينبّه العميل عندما يتبقى ≤ {govThresholdPct}%</span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Per-Service Points Consumption Editor */}
                  <div
                    data-testid="admin-service-costs-editor"
                    className="bg-[#252322] border border-[#3A3837] rounded-xl p-5 space-y-4"
                  >
                    <h2 className="text-base font-bold text-white">2. تعديل عدد النقاط المستهلكة لكل خدمة</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      {DEFAULT_AI_SERVICE_SPECS.map((spec) => (
                        <div key={spec.key} className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-white">{spec.labelAr}</span>
                            <span className="font-mono text-[10px] text-[#8A8786]">{spec.key}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              data-testid={`admin-service-cost-input-${spec.key}`}
                              value={govServiceCosts[spec.key] ?? spec.credits}
                              onChange={(e) =>
                                setGovServiceCosts((prev) => ({
                                  ...prev,
                                  [spec.key]: Math.max(0, parseInt(e.target.value || "0", 10) || 0),
                                }))
                              }
                              className="w-24 px-2.5 py-1.5 rounded bg-[#252322] border border-[#3A3837] focus:border-[#BC9368] text-white font-mono"
                            />
                            <span className="text-[#D4D0CD]">نقطة · حد التكلفة ≤ {spec.maxReserveCeilingSar.toFixed(2)} ر.س</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 3. Top-Up Packs Prices & Credits Editor */}
                  <div
                    data-testid="admin-topup-packs-editor"
                    className="bg-[#252322] border border-[#3A3837] rounded-xl p-5 space-y-4"
                  >
                    <h2 className="text-base font-bold text-white">3. تعديل أسعار ونقاط باقات الرصيد الإضافي (Top-Up)</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      {govTopUpPacks.map((pack, idx) => (
                        <div key={pack.code} className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3.5 space-y-2.5">
                          <div className="font-bold text-[#D5B490]">{pack.nameAr}</div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[11px] text-[#8A8786] block mb-1">النقاط</label>
                              <input
                                type="number"
                                min={10}
                                data-testid={`admin-topup-credits-${pack.code}`}
                                value={pack.credits}
                                onChange={(e) => {
                                  const val = Math.max(10, parseInt(e.target.value || "10", 10) || 10);
                                  setGovTopUpPacks((prev) =>
                                    prev.map((row, rIdx) => (rIdx === idx ? { ...row, credits: val } : row))
                                  );
                                }}
                                className="w-full px-2.5 py-1.5 rounded bg-[#252322] border border-[#3A3837] text-white font-mono"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-[#8A8786] block mb-1">السعر (ر.س)</label>
                              <input
                                type="number"
                                min={1}
                                data-testid={`admin-topup-price-${pack.code}`}
                                value={pack.priceSar}
                                onChange={(e) => {
                                  const val = Math.max(1, parseFloat(e.target.value || "1") || 1);
                                  setGovTopUpPacks((prev) =>
                                    prev.map((row, rIdx) =>
                                      rIdx === idx ? { ...row, priceSar: val, priceMinor: Math.round(val * 100) } : row
                                    )
                                  );
                                }}
                                className="w-full px-2.5 py-1.5 rounded bg-[#252322] border border-[#3A3837] text-white font-mono"
                              />
                            </div>
                          </div>
                          <div className="text-[11px] text-emerald-300 font-mono">
                            سعر النقطة: {(pack.priceSar / Math.max(1, pack.credits)).toFixed(2)} ر.س
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 4. Profitability, Provider Benchmarks & Live Margin Guard */}
                  <div
                    data-testid="admin-ai-profitability-monitor"
                    className="bg-[#252322] border border-[#BC9368]/40 rounded-xl p-5 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#BC9368]" />
                        <span>4. دراسة التكاليف الفعلية للذكاء الاصطناعي وهامش الربحية للباقات</span>
                      </h2>
                      <span className="text-[11px] text-[#D4D0CD]">
                        {vatRegistered ? "محتسب بعد خصم ضريبة القيمة المضافة 15% من الإيراد" : "الوضع الحالي: ما قبل التسجيل الضريبي (0% VAT)"}
                      </span>
                    </div>

                    {/* Live Usage Totals */}
                    {aiProfitabilityReport?.summary && (
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                        <div className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3">
                          <div className="text-[#8A8786]">إجمالي طلبات AI المسجلة</div>
                          <div className="text-lg font-bold text-white mt-1 tabular-nums">
                            {aiProfitabilityReport.summary.totalAiCalls}
                          </div>
                        </div>
                        <div className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3">
                          <div className="text-[#8A8786]">عمليات فشلت وأُعيدت (0 خصم)</div>
                          <div className="text-lg font-bold text-emerald-300 mt-1 tabular-nums">
                            {aiProfitabilityReport.summary.failedReleasedCalls}
                          </div>
                        </div>
                        <div className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3">
                          <div className="text-[#8A8786]">النقاط المستهلكة فعلياً</div>
                          <div className="text-lg font-bold text-amber-300 mt-1 tabular-nums">
                            {aiProfitabilityReport.summary.totalCreditsConsumed}
                          </div>
                        </div>
                        <div className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3">
                          <div className="text-[#8A8786]">التكلفة التقديرية للمزودين</div>
                          <div className="text-lg font-bold text-[#D5B490] mt-1 font-mono tabular-nums">
                            {Number(aiProfitabilityReport.summary.totalActualCostSar || 0).toFixed(4)} ر.س
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Live Profitability Table Across Plans */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-[#1B1B1B] text-[#D4D0CD]">
                          <tr>
                            <th className="p-3">الباقة</th>
                            <th className="p-3">الرصيد الشهري</th>
                            <th className="p-3">صافي الإيراد الشهري (سنوي/12)</th>
                            <th className="p-3">التكلفة الحالية القصوى (Gemini)</th>
                            <th className="p-3">السقف التحوطي (صور+فيديو سحابي)</th>
                            <th className="p-3">هامش الربح الأدنى</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3A3837]">
                          {computeBusinessCircleProfitabilityStudy({
                            governance: {
                              serviceCosts: govServiceCosts,
                              planMonthlyCredits: govPlanQuotas,
                              topUpPacks: govTopUpPacks,
                              lowCreditThresholdPct: govThresholdPct,
                            },
                            vatRegistered,
                          }).map((row) => (
                            <tr key={row.planCode} className="hover:bg-[#1F1D1D]">
                              <td className="p-3 font-bold text-white">{row.planNameEn}</td>
                              <td className="p-3 font-mono text-[#D5B490]">{row.monthlyCredits} نقطة/شهر</td>
                              <td className="p-3 font-mono">{row.effectiveMonthlyRevenuePreVatSar.toFixed(2)} ر.س</td>
                              <td className="p-3 font-mono text-emerald-300">{row.actualGeminiMaxCostSar.toFixed(2)} ر.س ({row.actualGrossMarginPct}%)</td>
                              <td className="p-3 font-mono text-amber-300">{row.extremeCloudVideoMaxCostSar.toFixed(2)} ر.س</td>
                              <td className="p-3">
                                <span
                                  className={`px-2 py-0.5 rounded font-bold ${
                                    row.sustainableMarginOk
                                      ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/40"
                                      : "bg-red-950/60 text-red-300 border border-red-500/40"
                                  }`}
                                >
                                  {row.extremeScenarioMarginPct}% {row.sustainableMarginOk ? "✓ آمن" : "تنبيه: مرتفع"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Platform AI Providers Cost Table */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#D5B490]">مزودو الذكاء الاصطناعي في المنصة وأسعار التشغيل الفعلية:</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-[11px]">
                        {AI_PROVIDER_COST_BENCHMARKS.map((b) => (
                          <div key={b.providerId} className="bg-[#1B1B1B] border border-[#3A3837] rounded-lg p-3 space-y-1">
                            <div className="font-bold text-white">{b.providerNameAr}</div>
                            <div className="font-mono text-[10px] text-[#BC9368]">{b.modelId}</div>
                            <div className="text-[#D4D0CD]">{b.roleInPlatformAr}</div>
                            <div className="font-mono text-emerald-300 pt-1">
                              متوسط العملية: {b.typicalCallCostSar.toFixed(4)} ر.س · {b.runtimeStatusAr}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Grant Free/Promo Credits Directly to Organizations */}
                    <div className="space-y-2 pt-2 border-t border-[#3A3837]">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Gift className="w-4 h-4 text-[#BC9368]" />
                          <span>متابعة أرصدة العملاء ومنح رصيد مجاني / ترويجي</span>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                          <thead className="bg-[#1B1B1B] text-[#D4D0CD]">
                            <tr>
                              <th className="p-2.5">المنظمة</th>
                              <th className="p-2.5">الباقة</th>
                              <th className="p-2.5">الرصيد المتبقي</th>
                              <th className="p-2.5">إجراء ترويجي</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#3A3837]">
                            {organizations.slice(0, 12).map((org) => (
                              <tr key={org.id} className="hover:bg-[#1F1D1D]">
                                <td className="p-2.5 font-semibold text-white">{org.name}</td>
                                <td className="p-2.5 font-mono text-[#D5B490]">{org.planTier}</td>
                                <td className="p-2.5 font-mono">{org.aiCreditBalance} نقطة</td>
                                <td className="p-2.5">
                                  <button
                                    type="button"
                                    data-testid={`admin-promo-grant-btn-${org.id}`}
                                    onClick={() => {
                                      setSelectedOrgForAdjustment(org);
                                      setAdjustmentAmount("50");
                                      setAdjustmentReason("منح رصيد ترويجي مجاني للعميل");
                                    }}
                                    className="px-2.5 py-1 rounded bg-[#BC9368]/20 hover:bg-[#BC9368] text-[#D5B490] hover:text-[#1B1B1B] border border-[#BC9368]/40 font-bold transition cursor-pointer"
                                  >
                                    + منح رصيد مجاني / ترويجي
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Audit Ledger Table */}
                  <div className="bg-[#252322] border border-[#3A3837] rounded-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#3A3837] text-sm font-bold text-white">
                      سجل تدقيق تعديلات ومنح رصيد الذكاء الاصطناعي
                    </div>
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
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#BC9368] text-[#1B1B1B] font-semibold text-sm hover:bg-[#D5B490] transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span>تصدير ملف CSV</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: CONTACT & ENTERPRISE QUOTE INQUIRIES */}
              {activeTab === "inquiries" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">الاستفسارات وطلبات عروض الأسعار</h1>
                    <p className="text-sm text-[#D4D0CD]">
                      طلبات العملاء من نموذج «تواصل معنا» وطلبات باقة Circle Enterprise المحفوظة في قاعدة البيانات
                    </p>
                  </div>

                  <div className="bg-[#252322] border border-[#3A3837] rounded-xl overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="border-b border-[#3A3837] text-xs text-[#D5B490] uppercase">
                          <th className="p-4">المرجع والنوع</th>
                          <th className="p-4">العميل</th>
                          <th className="p-4">الموضوع والتفاصيل</th>
                          <th className="p-4">الحالة</th>
                          <th className="p-4">تحديث الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#3A3837] text-sm">
                        {inquiries.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-[#8A8786]">
                              لا توجد طلبات تواصل أو عروض أسعار مسجلة بعد.
                            </td>
                          </tr>
                        ) : (
                          inquiries.map((q) => (
                            <tr key={q.id} className="hover:bg-[#2A2827]">
                              <td className="p-4">
                                <div className="font-mono text-xs text-[#D5B490]">{q.id}</div>
                                <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#1B1B1B] border border-[#5A5759]/40 text-[10px] text-[#D4D0CD]">
                                  {q.kind === "ENTERPRISE_QUOTE" ? "عرض سعر Enterprise" : "استفسار عام"}
                                </span>
                              </td>
                              <td className="p-4">
                                <div className="font-semibold text-white">{q.name}</div>
                                <div className="text-xs text-[#D4D0CD] font-mono">{q.email}</div>
                                {q.phone && <div className="text-xs text-[#8A8786] font-mono" dir="ltr">{q.phone}</div>}
                              </td>
                              <td className="p-4 max-w-md">
                                <div className="font-semibold text-xs text-[#E5E0DB]">{q.subject}</div>
                                <p className="text-xs text-[#ABA49D] mt-1 line-clamp-2">{q.message}</p>
                                <div className="text-[10px] text-[#8A8786] mt-1">
                                  {new Date(q.createdAt).toLocaleString("ar-SA")}
                                </div>
                              </td>
                              <td className="p-4">
                                <span
                                  className={`px-2 py-0.5 rounded text-xs font-bold ${
                                    q.status === "QUOTED"
                                      ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/40"
                                      : q.status === "IN_REVIEW"
                                      ? "bg-amber-950/60 text-amber-300 border border-amber-500/40"
                                      : q.status === "CLOSED"
                                      ? "bg-[#1B1B1B] text-[#8A8786]"
                                      : "bg-sky-950/60 text-sky-300 border border-sky-500/40"
                                  }`}
                                >
                                  {q.status}
                                </span>
                              </td>
                              <td className="p-4">
                                <select
                                  value={q.status}
                                  onChange={(e) =>
                                    handleUpdateInquiryStatus(q.id, e.target.value as any)
                                  }
                                  className="bg-[#1B1B1B] border border-[#5A5759]/50 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-[#BC9368] focus:outline-none"
                                >
                                  <option value="NEW">NEW (جديد)</option>
                                  <option value="IN_REVIEW">IN_REVIEW (قيد المراجعة)</option>
                                  <option value="QUOTED">QUOTED (تم إرسال العرض)</option>
                                  <option value="CLOSED">CLOSED (مغلق)</option>
                                </select>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 7: PLATFORM SETTINGS */}
              {activeTab === "settings" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">إعدادات المنصة والنظام الضريبي</h1>
                    <p className="text-sm text-[#D4D0CD]">التحكم المركزي في التفعيل الضريبي (15% VAT)، معايير التشغيل ومفاتيح الطوارئ</p>
                  </div>

                  {/* Tax System & Official VAT Registration Card */}
                  <div
                    data-testid="admin-vat-settings-card"
                    className="bg-[#252322] border border-[#BC9368]/45 rounded-xl p-6 space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#3A3837] pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <ReceiptText className="w-5 h-5 text-[#BC9368]" />
                          <h2 className="text-lg font-bold text-white">
                            النظام الضريبي وضريبة القيمة المضافة (15% VAT)
                          </h2>
                        </div>
                        <p className="text-xs text-[#D4D0CD]">
                          فعّل هذا الخيار عند تسجيل الشركة ضريبياً رسمياً ليتم احتساب 15% داخل الأسعار المعتمدة، وإظهار عبارة «الأسعار شاملة ضريبة القيمة المضافة»، وتفصيل قبل الضريبة والضريبة والإجمالي في الفواتير الإلكترونية.
                        </p>
                      </div>
                      <button
                        type="button"
                        data-testid="admin-toggle-vat-btn"
                        disabled={isSavingTaxSetting}
                        onClick={() => handleToggleVatRegistration(!vatRegistered)}
                        className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          vatRegistered
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                            : "bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
                        }`}
                      >
                        {vatRegistered
                          ? "✓ النظام الضريبي مفعّل (إيقاف)"
                          : "تفعيل النظام الضريبي الرسمي (15%)"}
                      </button>
                    </div>

                    {taxFeedback && (
                      <div
                        className={`p-3 rounded-lg text-xs border ${
                          taxFeedback.type === "success"
                            ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                            : "bg-red-950/40 border-red-500/40 text-red-300"
                        }`}
                      >
                        {taxFeedback.text}
                      </div>
                    )}

                    <form onSubmit={handleSaveTaxNumber} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                      <div className="flex-1 space-y-1">
                        <label className="text-xs text-[#D4D0CD] block">
                          الرقم الضريبي للمنشأة (اختياري — يظهر في الفاتورة الإلكترونية بعد التفعيل)
                        </label>
                        <input
                          type="text"
                          value={companyTaxNumber}
                          onChange={(e) => setCompanyTaxNumber(e.target.value)}
                          placeholder="3XXXXXXXXXXXXX3"
                          className="w-full px-3.5 py-2 rounded-lg bg-[#1B1B1B] border border-[#3A3837] focus:border-[#BC9368] outline-none text-xs font-mono text-white"
                        />
                      </div>
                      <Button
                        type="submit"
                        data-testid="admin-save-tax-number-btn"
                        disabled={isSavingTaxSetting}
                        variant="outline"
                        className="border-[#BC9368]/60 text-[#D5B490] hover:bg-[#BC9368] hover:text-[#0C0A0A] text-xs font-bold py-2 px-5"
                      >
                        حفظ الرقم الضريبي
                      </Button>
                    </form>

                    {/* Live Preview of Electronic Invoice Split under Current Toggle */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                      {[
                        { label: "Circle Starter (شهري — 799 ر.س)", grossMinor: 79900 },
                        { label: "Circle Growth (شهري — 1,699 ر.س)", grossMinor: 169900 },
                      ].map((row) => {
                        const split = computeInclusiveVatBreakdown({
                          grossMinor: row.grossMinor,
                          vatRegistered,
                          vatRatePercent: 15,
                        });
                        return (
                          <div key={row.label} className="rounded-lg bg-[#1B1B1B] border border-[#3A3837] p-3 space-y-1">
                            <div className="font-bold text-[#D5B490]">{row.label}</div>
                            <div className="flex justify-between text-[#A9A4A6]">
                              <span>قبل الضريبة:</span>
                              <span className="font-mono text-white">{split.subtotalSar.toFixed(2)} ر.س</span>
                            </div>
                            <div className="flex justify-between text-[#A9A4A6]">
                              <span>الضريبة ({split.vatRatePercent}%):</span>
                              <span className="font-mono text-white">{split.vatSar.toFixed(2)} ر.س</span>
                            </div>
                            <div className="flex justify-between font-bold border-t border-[#3A3837] pt-1 text-emerald-300">
                              <span>الإجمالي:</span>
                              <span className="font-mono">{split.totalSar.toFixed(2)} ر.س</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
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
              <div className="flex flex-wrap gap-1.5">
                {[25, 50, 100, 250].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAdjustmentAmount(String(preset));
                      if (!adjustmentReason.trim()) {
                        setAdjustmentReason("منح رصيد ترويجي مجاني للعميل");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1B1B1B] border border-[#BC9368]/40 text-[11px] font-bold text-[#D5B490] hover:bg-[#BC9368] hover:text-[#1B1B1B] cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>+{preset} رصيد ترويجي</span>
                  </button>
                ))}
              </div>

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
