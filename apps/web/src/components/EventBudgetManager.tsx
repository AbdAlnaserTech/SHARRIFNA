"use client";

import React, { useState, useEffect } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Select,
  Badge,
} from "@sharrifna/ui";
import {
  DollarSign,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  Receipt,
  Calendar,
  Building,
  RefreshCw,
  AlertCircle,
  FileText,
} from "lucide-react";
import {
  BudgetSummary,
  BudgetPlanItem,
  ExpenseEntry,
  BudgetCategory,
  EventVendor,
} from "@sharrifna/shared";

interface EventBudgetManagerProps {
  eventId: string;
}

const CATEGORY_NAMES: Record<BudgetCategory, { ar: string; en: string }> = {
  VENUE: { ar: "القاعة والموقع", en: "Venue & Hall" },
  CATERING: { ar: "الضيافة والإعاشة", en: "Catering & Hospitality" },
  PRODUCTION: { ar: "الإنتاج والصوتيات والإضاءة", en: "Production & AV" },
  MARKETING: { ar: "التسويق والإعلام والطباعة", en: "Marketing & Media" },
  HOSPITALITY: { ar: "استقبال كبار الشخصيات والبروتوكول", en: "VIP & Protocol" },
  LOGISTICS: { ar: "اللوجستيات والمواصلات", en: "Logistics & Transport" },
  SECURITY: { ar: "الحراسة والسلامة والتنظيم", en: "Security & Safety" },
  OTHER: { ar: "مصروفات متنوعة واحتياطي", en: "Miscellaneous / Reserve" },
};

export function EventBudgetManager({ eventId }: EventBudgetManagerProps) {
  const { locale } = useDirection();
  const [data, setData] = useState<{
    summary: BudgetSummary | null;
    plans: BudgetPlanItem[];
    expenses: ExpenseEntry[];
  }>({
    summary: null,
    plans: [],
    expenses: [],
  });
  const [vendors, setVendors] = useState<EventVendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Tabs inside Budget Manager
  const [activeSubTab, setActiveSubTab] = useState<"summary" | "plans" | "expenses">("summary");

  // Plan item form
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [planCategory, setPlanCategory] = useState<BudgetCategory>("VENUE");
  const [planDesc, setPlanDesc] = useState("");
  const [planAmountSar, setPlanAmountSar] = useState("");
  const [isSubmittingPlan, setIsSubmittingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  // Expense entry form
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [expCategory, setExpCategory] = useState<BudgetCategory>("VENUE");
  const [expDesc, setExpDesc] = useState("");
  const [expAmountSar, setExpAmountSar] = useState("");
  const [expDate, setExpDate] = useState(() => new Date().toISOString().split("T")[0] || "");
  const [expVendorId, setExpVendorId] = useState("");
  const [expReceiptRef, setExpReceiptRef] = useState("");
  const [isSubmittingExpense, setIsSubmittingExpense] = useState(false);
  const [expenseError, setExpenseError] = useState<string | null>(null);

  const loadBudgetData = async () => {
    setIsLoading(true);
    try {
      const [bRes, vRes] = await Promise.all([
        fetch(`/api/v1/events/${eventId}/budget`),
        fetch(`/api/v1/events/${eventId}/vendors`),
      ]);

      if (bRes.ok) {
        const json = await bRes.json();
        setData({
          summary: json.data,
          plans: json.data.plans || [],
          expenses: json.data.expenses || [],
        });
      }

      if (vRes.ok) {
        const vJson = await vRes.json();
        setVendors(vJson.data || []);
      }
    } catch (err) {
      console.error("Failed to load budget", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBudgetData();
  }, [eventId]);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountSar = parseFloat(planAmountSar);
    if (!planDesc.trim() || isNaN(amountSar) || amountSar < 0) {
      setPlanError(locale === "ar" ? "يرجى إدخال وصف ومبلغ تقديري صحيح" : "Valid description and amount required");
      return;
    }
    setPlanError(null);
    setIsSubmittingPlan(true);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/budget`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: planCategory,
          description: planDesc.trim(),
          plannedAmountMinor: Math.round(amountSar * 100),
        }),
      });

      if (res.ok) {
        setShowAddPlan(false);
        setPlanDesc("");
        setPlanAmountSar("");
        await loadBudgetData();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setPlanError(errJson.error || "Failed to add plan item");
      }
    } catch {
      setPlanError("Network error");
    } finally {
      setIsSubmittingPlan(false);
    }
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountSar = parseFloat(expAmountSar);
    if (!expDesc.trim() || isNaN(amountSar) || amountSar <= 0) {
      setExpenseError(locale === "ar" ? "يرجى إدخال وصف ومبلغ مصروفات موجب" : "Valid description and positive amount required");
      return;
    }
    setExpenseError(null);
    setIsSubmittingExpense(true);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/budget/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: expCategory,
          description: expDesc.trim(),
          amountMinor: Math.round(amountSar * 100),
          expenseDate: expDate,
          vendorId: expVendorId || undefined,
          receiptRef: expReceiptRef.trim() || undefined,
        }),
      });

      if (res.ok) {
        setShowAddExpense(false);
        setExpDesc("");
        setExpAmountSar("");
        setExpReceiptRef("");
        await loadBudgetData();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setExpenseError(errJson.error || "Failed to record expense");
      }
    } catch {
      setExpenseError("Network error");
    } finally {
      setIsSubmittingExpense(false);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    try {
      const res = await fetch(`/api/v1/events/${eventId}/budget/expenses/${expenseId}`, { method: "DELETE" });
      if (res.ok) {
        await loadBudgetData();
      }
    } catch (err) {
      console.error("Failed to delete expense", err);
    }
  };

  const formatSar = (minor: number) => {
    return (minor / 100).toLocaleString(locale === "ar" ? "ar-SA" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const summary = data.summary;
  const totalPlannedMinor = summary?.totalPlannedMinor ?? 0;
  const totalActualMinor = summary?.totalActualMinor ?? 0;
  const remainingMinor = summary?.remainingMinor ?? 0;

  return (
    <div className="space-y-6 text-start">
      {/* Disclaimer Banner */}
      <Card className="bg-[#252322] border-[#BC9368]/30">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-5 h-5 text-[#BC9368]" />
              <CardTitle className="text-lg text-white">
                {locale === "ar" ? "الميزانية والمصروفات التشغيلية (Internal Ledger)" : "Event Budget & Expense Ledger"}
              </CardTitle>
            </div>
            <CardDescription className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? "دفتر داخلي تقديري لتتبع النفقات التقديرية والفعلية للمناسبة دون إجراء أي خصومات بنكية أو مدفوعات إلكترونية"
                : "Internal planned-vs-actual ledger. Strictly operational tracking; zero live billing."}
            </CardDescription>
          </div>

          <Badge variant="gold" className="text-[10px] self-start sm:self-center">
            {locale === "ar" ? "سجل تقديري داخلي • 0 بوابات دفع" : "Internal Ledger • 0 Live Gateways"}
          </Badge>
        </CardHeader>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-[#252322] border-[#5A5759]/30">
          <span className="text-[11px] text-[#D4D0CD] block mb-1">
            {locale === "ar" ? "الميزانية المخططة الإجمالية" : "Total Planned Budget"}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold font-mono text-white">{formatSar(totalPlannedMinor)}</span>
            <span className="text-xs text-[#BC9368] font-bold">SAR</span>
          </div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#5A5759]/30">
          <span className="text-[11px] text-[#D4D0CD] block mb-1">
            {locale === "ar" ? "المصروفات الفعلية المسجلة" : "Actual Expenses Recorded"}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold font-mono text-amber-300">{formatSar(totalActualMinor)}</span>
            <span className="text-xs text-[#BC9368] font-bold">SAR</span>
          </div>
        </Card>

        <Card className={`p-4 border ${remainingMinor >= 0 ? "bg-[#1E2521] border-emerald-500/40" : "bg-[#281D1E] border-red-500/40"}`}>
          <span className="text-[11px] text-[#D4D0CD] block mb-1">
            {locale === "ar" ? "المتبقي من الميزانية" : "Remaining Variance"}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-xl font-bold font-mono ${remainingMinor >= 0 ? "text-emerald-300" : "text-red-400"}`}>
              {formatSar(remainingMinor)}
            </span>
            <span className="text-xs text-[#BC9368] font-bold">SAR</span>
          </div>
        </Card>
      </div>

      {/* Navigation Sub-Tabs & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5A5759]/30 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab("summary")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeSubTab === "summary" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD] hover:text-white"
            }`}
          >
            {locale === "ar" ? "تحليل الفئات" : "Category Breakdown"}
          </button>
          <button
            onClick={() => setActiveSubTab("plans")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeSubTab === "plans" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD] hover:text-white"
            }`}
          >
            {locale === "ar" ? `بنود الخطة (${data.plans.length})` : `Budget Plans (${data.plans.length})`}
          </button>
          <button
            onClick={() => setActiveSubTab("expenses")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeSubTab === "expenses" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD] hover:text-white"
            }`}
          >
            {locale === "ar" ? `سجل المصروفات (${data.expenses.length})` : `Expenses (${data.expenses.length})`}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowAddPlan(true)}
            variant="outline"
            size="sm"
            className="text-xs border-[#BC9368]/50 text-[#D5B490]"
          >
            <Plus className="w-3.5 h-3.5 ltr:mr-1 rtl:ml-1 inline" />
            {locale === "ar" ? "إضافة بند ميزانية" : "Add Budget Item"}
          </Button>

          <Button
            onClick={() => setShowAddExpense(true)}
            size="sm"
            className="text-xs bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold"
          >
            <Receipt className="w-3.5 h-3.5 ltr:mr-1 rtl:ml-1 inline" />
            {locale === "ar" ? "تسجيل مصروف فعلي" : "Record Expense"}
          </Button>
        </div>
      </div>

      {/* Add Plan Modal */}
      {showAddPlan && (
        <Card className="bg-[#1B1B1B] border-[#BC9368] p-5 shadow-xl">
          <form onSubmit={handleCreatePlan} className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#BC9368]" />
                {locale === "ar" ? "إضافة بند ميزانية مخطط" : "New Budget Plan Item"}
              </h3>
              <button type="button" onClick={() => setShowAddPlan(false)} className="text-[#D4D0CD] text-sm">✕</button>
            </div>

            {planError && (
              <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-500/40 text-xs text-red-300">
                {planError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "فئة النفقات:" : "Expense Category:"}
                </label>
                <Select
                  value={planCategory}
                  onChange={(e) => setPlanCategory(e.target.value as BudgetCategory)}
                  options={Object.keys(CATEGORY_NAMES).map((k) => ({
                    value: k,
                    label: locale === "ar" ? CATEGORY_NAMES[k as BudgetCategory].ar : CATEGORY_NAMES[k as BudgetCategory].en,
                  }))}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "المبلغ المخطط (SAR):" : "Planned Amount (SAR):"}
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={planAmountSar}
                  onChange={(e) => setPlanAmountSar(e.target.value)}
                  placeholder="50000.00"
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                {locale === "ar" ? "وصف البند التقديري:" : "Description:"}
              </label>
              <Input
                value={planDesc}
                onChange={(e) => setPlanDesc(e.target.value)}
                placeholder={locale === "ar" ? "مثال: حجز القاعة وتجهيزات الضيافة الرئيسية" : "e.g. Venue deposit & security"}
                className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#5A5759]/30">
              <Button type="button" variant="ghost" onClick={() => setShowAddPlan(false)} className="text-xs text-[#D4D0CD]">
                {locale === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" disabled={isSubmittingPlan} className="text-xs bg-[#BC9368] text-[#0C0A0A] font-bold">
                {isSubmittingPlan ? (locale === "ar" ? "جارٍ الحفظ..." : "Saving...") : (locale === "ar" ? "حفظ البند" : "Save Item")}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Add Expense Modal */}
      {showAddExpense && (
        <Card className="bg-[#1B1B1B] border-[#BC9368] p-5 shadow-xl">
          <form onSubmit={handleCreateExpense} className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#BC9368]" />
                {locale === "ar" ? "تسجيل مصروف فعلي في السجل" : "Record Actual Expense"}
              </h3>
              <button type="button" onClick={() => setShowAddExpense(false)} className="text-[#D4D0CD] text-sm">✕</button>
            </div>

            {expenseError && (
              <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-500/40 text-xs text-red-300">
                {expenseError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "الفئة:" : "Category:"}
                </label>
                <Select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as BudgetCategory)}
                  options={Object.keys(CATEGORY_NAMES).map((k) => ({
                    value: k,
                    label: locale === "ar" ? CATEGORY_NAMES[k as BudgetCategory].ar : CATEGORY_NAMES[k as BudgetCategory].en,
                  }))}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "المبلغ الفعلي (SAR):" : "Amount (SAR):"}
                </label>
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={expAmountSar}
                  onChange={(e) => setExpAmountSar(e.target.value)}
                  placeholder="12500.00"
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "تاريخ الصرف:" : "Expense Date:"}
                </label>
                <Input
                  type="date"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "المورد المرتبط (اختياري):" : "Associated Vendor (Optional):"}
                </label>
                <Select
                  value={expVendorId}
                  onChange={(e) => setExpVendorId(e.target.value)}
                  options={[
                    { value: "", label: locale === "ar" ? "بدون مورد محدد" : "None" },
                    ...vendors.map((v) => ({ value: v.id, label: v.name })),
                  ]}
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "رقم الفاتورة / السند الداخلي:" : "Internal Receipt Ref:"}
                </label>
                <Input
                  value={expReceiptRef}
                  onChange={(e) => setExpReceiptRef(e.target.value)}
                  placeholder="REC-2026-001"
                  className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                {locale === "ar" ? "وصف المصروف:" : "Description:"}
              </label>
              <Input
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                placeholder={locale === "ar" ? "مثال: دفعة تأكيد حجز قاعة الضيافة" : "e.g. Venue deposit payment"}
                className="text-xs bg-[#252322] border-[#5A5759]/40 text-white"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#5A5759]/30">
              <Button type="button" variant="ghost" onClick={() => setShowAddExpense(false)} className="text-xs text-[#D4D0CD]">
                {locale === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" disabled={isSubmittingExpense} className="text-xs bg-[#BC9368] text-[#0C0A0A] font-bold">
                {isSubmittingExpense ? (locale === "ar" ? "جارٍ الحفظ..." : "Saving...") : (locale === "ar" ? "تسجيل المصروف" : "Record Expense")}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Sub-Tab 1: Category Breakdown Table */}
      {activeSubTab === "summary" && (
        <Card className="bg-[#252322] border-[#5A5759]/30 overflow-hidden">
          <div className="p-4 border-b border-[#5A5759]/30">
            <h3 className="text-sm font-bold text-white">
              {locale === "ar" ? "جدول مقارنة النفقات التقديرية والفعلية حسب الفئة" : "Planned vs. Actual Expenditure"}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-[#1B1B1B] text-[#D4D0CD] border-b border-[#5A5759]/30">
                <tr>
                  <th className="p-3 font-semibold">{locale === "ar" ? "الفئة" : "Category"}</th>
                  <th className="p-3 font-semibold text-end">{locale === "ar" ? "المخطط (SAR)" : "Planned"}</th>
                  <th className="p-3 font-semibold text-end">{locale === "ar" ? "الفعلي (SAR)" : "Actual"}</th>
                  <th className="p-3 font-semibold text-end">{locale === "ar" ? "المتبقي (SAR)" : "Remaining"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#5A5759]/20">
                {summary?.categories.map((c) => (
                  <tr key={c.category} className="hover:bg-[#1B1B1B]/40">
                    <td className="p-3 font-medium text-white">
                      {locale === "ar" ? c.categoryNameAr : c.categoryNameEn}
                    </td>
                    <td className="p-3 text-end font-mono text-[#D4D0CD]">{formatSar(c.plannedMinor)}</td>
                    <td className="p-3 text-end font-mono text-amber-300">{formatSar(c.actualMinor)}</td>
                    <td className={`p-3 text-end font-mono font-semibold ${c.remainingMinor >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {formatSar(c.remainingMinor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Sub-Tab 2: Budget Plans */}
      {activeSubTab === "plans" && (
        <div className="space-y-3">
          {data.plans.length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#D4D0CD] bg-[#252322]/50 border-dashed border-[#5A5759]/40">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#BC9368]" />
              <p className="font-semibold text-white mb-1">
                {locale === "ar" ? "لا توجد بنود ميزانية مخططة مسجلة" : "No budget plan items registered"}
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.plans.map((p) => (
                <Card key={p.id} className="p-4 bg-[#252322] border-[#5A5759]/30">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-[#1B1B1B] text-[#BC9368] font-mono border border-[#BC9368]/30">
                        {locale === "ar" ? CATEGORY_NAMES[p.category]?.ar : CATEGORY_NAMES[p.category]?.en}
                      </span>
                      <h4 className="text-sm font-semibold text-white mt-1.5">{p.description}</h4>
                    </div>
                    <span className="text-base font-bold font-mono text-white">
                      {formatSar(p.plannedAmountMinor)} <span className="text-[10px] text-[#BC9368]">SAR</span>
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-Tab 3: Expenses Ledger */}
      {activeSubTab === "expenses" && (
        <div className="space-y-3">
          {data.expenses.length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#D4D0CD] bg-[#252322]/50 border-dashed border-[#5A5759]/40">
              <Receipt className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#BC9368]" />
              <p className="font-semibold text-white mb-1">
                {locale === "ar" ? "لم يتم تسجيل أي مصروفات فعلية بعد" : "No actual expenses recorded yet"}
              </p>
            </Card>
          ) : (
            <div className="space-y-2">
              {data.expenses.map((e) => (
                <Card key={e.id} className="p-3 bg-[#252322] border-[#5A5759]/30 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-[#1B1B1B] border border-[#BC9368]/20 text-[#BC9368]">
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">{e.description}</span>
                        <span className="px-2 py-0.5 rounded text-[9px] bg-[#1B1B1B] text-[#D4D0CD] border border-[#5A5759]/30">
                          {locale === "ar" ? CATEGORY_NAMES[e.category]?.ar : CATEGORY_NAMES[e.category]?.en}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-[#ABA49D] mt-0.5 font-mono">
                        <span>{e.expenseDate}</span>
                        {e.vendorName && <span>المورد: {e.vendorName}</span>}
                        {e.receiptRef && <span>سند: {e.receiptRef}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold font-mono text-amber-300">
                      {formatSar(e.amountMinor)} <span className="text-[10px] text-[#BC9368]">SAR</span>
                    </span>
                    <button
                      onClick={() => handleDeleteExpense(e.id)}
                      className="text-[#ABA49D] hover:text-red-400 p-1"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
