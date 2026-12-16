"use client";

import React, { useEffect, useState } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, EmptyState } from "@sharrifna/ui";
import {
  BarChart3,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Ticket,
  DollarSign,
  QrCode,
  Download,
  RefreshCw,
  Loader2,
  Sparkles,
  TrendingUp,
  FileSpreadsheet,
  ShieldCheck,
} from "lucide-react";

interface EventReportsManagerProps {
  eventId: string;
  eventTitle: string;
}

export function EventReportsManager({ eventId, eventTitle }: EventReportsManagerProps) {
  const { locale } = useDirection();

  const [rsvpMetrics, setRsvpMetrics] = useState<any>(null);
  const [commerceMetrics, setCommerceMetrics] = useState<any>(null);
  const [checkIns, setCheckIns] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const loadMetrics = async () => {
    setIsLoading(true);
    try {
      const [rsvpRes, commerceRes, checkInsRes, campaignsRes] = await Promise.all([
        fetch(`/api/v1/events/${eventId}/rsvp-metrics`),
        fetch(`/api/v1/events/${eventId}/commerce-metrics`),
        fetch(`/api/v1/events/${eventId}/check-ins`),
        fetch(`/api/v1/events/${eventId}/campaigns`),
      ]);

      if (rsvpRes.ok) {
        const json = await rsvpRes.json();
        setRsvpMetrics(json.data);
      }
      if (commerceRes.ok) {
        const json = await commerceRes.json();
        setCommerceMetrics(json.data);
      }
      if (checkInsRes.ok) {
        const json = await checkInsRes.json();
        setCheckIns(json.data || []);
      }
      if (campaignsRes.ok) {
        const json = await campaignsRes.json();
        setCampaigns(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load reports metrics", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, [eventId]);

  const handleExportCsv = async (type: "GUESTS_RSVP" | "ATTENDANCE" | "ORDERS_TICKETS" | "GATES_CHECKIN") => {
    setIsExporting(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/export?type=${type}`);
      if (!res.ok) throw new Error("Failed to download CSV");
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      let filename = `invailix-${type.toLowerCase()}-${eventId}.csv`;
      if (disposition && disposition.includes("filename=")) {
        const parts = disposition.split("filename=");
        if (parts[1]) {
          filename = parts[1].replace(/"/g, "").trim();
        }
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("CSV Export failed", err);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="py-16 text-center bg-[#252322] border-[#5A5759]/30">
        <div className="space-y-3">
          <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
          <p className="text-xs text-[#D4D0CD]">
            {locale === "ar" ? "جارٍ جمع وتحليل تقارير المناسبة..." : "Compiling Event Analytics & Reports..."}
          </p>
        </div>
      </Card>
    );
  }

  const validCheckInsCount = checkIns.filter((ci) => ci.status === "VALID_CHECKED_IN" && !ci.isReversed).length;
  const grossSar = commerceMetrics ? (commerceMetrics.grossRevenueMinor / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00";
  const hasData = (rsvpMetrics && rsvpMetrics.totalGuests > 0) || (commerceMetrics && commerceMetrics.totalOrders > 0) || checkIns.length > 0;

  return (
    <div className="space-y-6 text-start">
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#252322] border border-[#BC9368]/30 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#FFFFFF] font-arabic">
              {locale === "ar" ? "التقارير والتحليلات المباشرة" : "Live Reports & Telemetry"}
            </h2>
            <p className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? `بيانات حية مؤكدة لمناسبة: ${eventTitle}`
                : `Verified telemetry for: ${eventTitle}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={loadMetrics}
            className="border-[#5A5759]/40 hover:border-[#BC9368] text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 me-1.5" />
            <span>{locale === "ar" ? "تحديث" : "Refresh"}</span>
          </Button>

          <Button
            size="sm"
            onClick={() => handleExportCsv("GUESTS_RSVP")}
            disabled={isExporting}
            className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 me-1.5" />
            <span>
              {isExporting
                ? (locale === "ar" ? "جارٍ التصدير..." : "Exporting...")
                : (locale === "ar" ? "تصدير سريع (CSV)" : "Quick Export")}
            </span>
          </Button>
        </div>
      </div>

      {/* Consolidated Export Center */}
      <Card className="bg-[#252322] border border-[#BC9368]/30">
        <CardHeader className="pb-3 border-b border-[#5A5759]/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4 text-[#BC9368]" />
              <CardTitle className="text-sm font-bold font-arabic">
                {locale === "ar" ? "مركز التصدير الموحد (UTF-8 BOM)" : "Consolidated Export Center"}
              </CardTitle>
            </div>
            <span className="text-[10px] text-[#34C759] font-mono bg-[#1B1B1B] px-2 py-0.5 rounded border border-[#34C759]/30">
              Excel / Sheets UTF-8 Compatible
            </span>
          </div>
          <CardDescription className="text-xs text-[#D4D0CD]">
            {locale === "ar"
              ? "تصدير فوري لكافة السجلات الميدانية والمالية والتشغيلية بصيغة CSV المتوافقة تماماً مع مايكروسوفت إكسل واللغة العربية."
              : "Instant CSV exports with UTF-8 BOM encoding, fully compatible with Arabic characters in Microsoft Excel and Google Sheets."}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Export 1: Guests & RSVP */}
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-3.5 h-3.5 text-[#BC9368]" />
                <span className="font-semibold text-white">{locale === "ar" ? "قائمة المدعوين وRSVP" : "Guests & RSVP"}</span>
              </div>
              <p className="text-[11px] text-[#D4D0CD]">
                {locale === "ar" ? "الأسماء، الجوال، المجموعة، حالة التأكيد، والمرافقين." : "Names, mobile, groups, RSVP status, and companions."}
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              disabled={isExporting}
              onClick={() => handleExportCsv("GUESTS_RSVP")}
              className="w-full text-xs"
            >
              <Download className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
              {locale === "ar" ? "تحميل CSV" : "Download CSV"}
            </Button>
          </div>

          {/* Export 2: Gate Attendance */}
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <QrCode className="w-3.5 h-3.5 text-[#34C759]" />
                <span className="font-semibold text-white">{locale === "ar" ? "سجل حضور البوابات" : "Gate Inflow Log"}</span>
              </div>
              <p className="text-[11px] text-[#D4D0CD]">
                {locale === "ar" ? "التوقيت الدقيق، اسم البوابة، نوع البطاقة، وحالة التحضير." : "Exact timestamps, gate name, credential type, and status."}
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              disabled={isExporting}
              onClick={() => handleExportCsv("ATTENDANCE")}
              className="w-full text-xs"
            >
              <Download className="w-3.5 h-3.5 me-1 text-[#34C759]" />
              {locale === "ar" ? "تحميل CSV" : "Download CSV"}
            </Button>
          </div>

          {/* Export 3: Orders & Tickets */}
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Ticket className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-semibold text-white">{locale === "ar" ? "الطلبات والتذاكر المصدرة" : "Orders & Tickets"}</span>
              </div>
              <p className="text-[11px] text-[#D4D0CD]">
                {locale === "ar" ? "رقم الطلب، اسم المشتري، نوع التذكرة، والمبالغ المالية." : "Order #, buyer, ticket tiers, and transaction amounts."}
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              disabled={isExporting}
              onClick={() => handleExportCsv("ORDERS_TICKETS")}
              className="w-full text-xs"
            >
              <Download className="w-3.5 h-3.5 me-1 text-blue-400" />
              {locale === "ar" ? "تحميل CSV" : "Download CSV"}
            </Button>
          </div>

          {/* Export 4: Gate Checkin Summary */}
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold text-white">{locale === "ar" ? "ملخص البوابات والمشغلين" : "Gates & Staff"}</span>
              </div>
              <p className="text-[11px] text-[#D4D0CD]">
                {locale === "ar" ? "إحصائيات كل بوابة، عدد عمليات المسح الناجحة والمكررة." : "Summary per gate, valid scans, duplicates, and reversals."}
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              disabled={isExporting}
              onClick={() => handleExportCsv("GATES_CHECKIN")}
              className="w-full text-xs"
            >
              <Download className="w-3.5 h-3.5 me-1 text-amber-400" />
              {locale === "ar" ? "تحميل CSV" : "Download CSV"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {!hasData ? (
        <Card className="py-16 bg-[#252322] border-[#5A5759]/30 text-center">
          <EmptyState
            icon={<BarChart3 className="w-12 h-12 text-[#ABA49D]" />}
            title={locale === "ar" ? "لا توجد بيانات كافية للتقارير حتى الآن" : "No Report Telemetry Yet"}
            description={
              locale === "ar"
                ? "ابدأ بإضافة المدعوين أو بيع التذاكر أو إجراء عمليات تحضير على البوابات لعرض الإحصائيات الدقيقة."
                : "Add guests, sell tickets, or perform gate check-ins to view real-time analytical reports."
            }
          />
        </Card>
      ) : (
        <>
          {/* Section 1: RSVP Metrics KPIs */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#FFFFFF] flex items-center gap-2 font-arabic">
              <Users className="w-4 h-4 text-[#BC9368]" />
              <span>{locale === "ar" ? "مؤشرات الحضور وتأكيدات RSVP" : "RSVP & Confirmation Telemetry"}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                <span className="text-[11px] text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "إجمالي المدعوين" : "Total Invited"}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#FFFFFF]">
                  {rsvpMetrics?.totalGuests || 0}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#252322] border border-[#34C759]/30">
                <span className="text-[11px] text-[#34C759] block mb-1">
                  {locale === "ar" ? "المؤكدين + المرافقين" : "Confirmed Headcount"}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#34C759]">
                  {rsvpMetrics?.totalExpectedHeadcount || 0}
                </span>
                <span className="text-[10px] text-[#D4D0CD] block mt-0.5">
                  ({rsvpMetrics?.confirmedGuests || 0} {locale === "ar" ? "ضيف" : "guest"} + {rsvpMetrics?.confirmedCompanions || 0} {locale === "ar" ? "مرافق" : "comp"})
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#252322] border border-[#FF3B30]/30">
                <span className="text-[11px] text-[#FF3B30] block mb-1">
                  {locale === "ar" ? "المعتذرين" : "Declined"}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#FF3B30]">
                  {rsvpMetrics?.declinedGuests || 0}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#252322] border border-[#BC9368]/30">
                <span className="text-[11px] text-[#BC9368] block mb-1">
                  {locale === "ar" ? "نسبة الاستجابة" : "Response Rate"}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#BC9368]">
                  {rsvpMetrics?.responseRatePercentage || 0}%
                </span>
                <span className="text-[10px] text-[#D4D0CD] block mt-0.5">
                  {rsvpMetrics?.pendingGuests || 0} {locale === "ar" ? "بانتظار الرد" : "pending"}
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Ticket & Commerce Metrics */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#FFFFFF] flex items-center gap-2 font-arabic">
              <Ticket className="w-4 h-4 text-[#BC9368]" />
              <span>{locale === "ar" ? "مبيعات التذاكر والعمليات المالية" : "Ticket Commerce & Revenue"}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                <span className="text-[11px] text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "إجمالي الإيرادات" : "Gross Revenue"}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#BC9368] font-mono">
                  {grossSar} <span className="text-xs font-sans text-white">SAR</span>
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                <span className="text-[11px] text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "التذاكر المباعة" : "Tickets Sold"}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#FFFFFF]">
                  {commerceMetrics?.ticketsSold || 0}
                </span>
                <span className="text-[10px] text-[#ABA49D] block mt-0.5">
                  {commerceMetrics?.ticketsRemaining ?? 0} {locale === "ar" ? "متبقية" : "remaining"}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                <span className="text-[11px] text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "الطلبات المدفوعة" : "Paid Orders"}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#34C759]">
                  {commerceMetrics?.paidOrders || 0}
                </span>
                <span className="text-[10px] text-[#ABA49D] block mt-0.5">
                  {locale === "ar" ? "من أصل" : "of"} {commerceMetrics?.totalOrders || 0}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                <span className="text-[11px] text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "التسجيلات النشطة" : "Active Registrations"}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[#FFFFFF]">
                  {commerceMetrics?.activeRegistrations || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Gate & Attendance Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#FFFFFF] flex items-center gap-2 font-arabic">
              <QrCode className="w-4 h-4 text-[#BC9368]" />
              <span>{locale === "ar" ? "إحصائيات بوابات التحضير والميدان" : "Gate Terminal & Inflow"}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                <span className="text-[11px] text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "إجمالي عمليات المسح الناجحة" : "Total Valid Check-ins"}
                </span>
                <span className="text-2xl font-bold text-[#34C759]">
                  {validCheckInsCount}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                <span className="text-[11px] text-[#D4D0CD] block mb-1">
                  {locale === "ar" ? "إجمالي السجلات المسجلة" : "Total Inflow Log"}
                </span>
                <span className="text-2xl font-bold text-[#FFFFFF]">
                  {checkIns.length}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#D4D0CD] block mb-1">
                    {locale === "ar" ? "حالة الأمان والحماية" : "Security Posture"}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-[#34C759] font-medium">
                    <ShieldCheck className="w-4 h-4" />
                    <span>{locale === "ar" ? "تحقق سحابي مشفر" : "Online Verified"}</span>
                  </div>
                </div>
                <Badge variant="gold">SHA-256</Badge>
              </div>
            </div>

            {checkIns.length > 0 && (
              <Card className="bg-[#252322] border-[#5A5759]/30 overflow-hidden">
                <CardHeader className="py-3 px-4 border-b border-[#5A5759]/30">
                  <CardTitle className="text-xs font-bold">
                    {locale === "ar" ? "أحدث حركات الدخول على البوابات" : "Recent Inflow Activity"}
                  </CardTitle>
                </CardHeader>
                <div className="max-h-60 overflow-y-auto">
                  <table className="w-full text-[11px]">
                    <thead className="bg-[#1B1B1B] text-[#D4D0CD] sticky top-0">
                      <tr>
                        <th className="p-2.5 text-start">{locale === "ar" ? "النوع" : "Type"}</th>
                        <th className="p-2.5 text-start">{locale === "ar" ? "البوابة" : "Gate"}</th>
                        <th className="p-2.5 text-start">{locale === "ar" ? "الحالة" : "Status"}</th>
                        <th className="p-2.5 text-start">{locale === "ar" ? "التوقيت" : "Time"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#5A5759]/20">
                      {checkIns.slice(0, 10).map((ci) => (
                        <tr key={ci.id} className="hover:bg-[#1B1B1B]/40">
                          <td className="p-2.5 font-mono text-[#BC9368]">
                            {ci.ticketId ? "TICKET" : ci.registrationId ? "REG" : "PASS"}
                          </td>
                          <td className="p-2.5 text-[#FFFFFF]">{ci.gate?.name || "Main Gate"}</td>
                          <td className="p-2.5">
                            <Badge variant={ci.status === "VALID_CHECKED_IN" ? "success" : "neutral"}>
                              {ci.status}
                            </Badge>
                          </td>
                          <td className="p-2.5 text-[#ABA49D]">
                            {ci.checkedInAt ? new Date(ci.checkedInAt).toLocaleTimeString() : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* Campaign Operations Reporting */}
            <Card className="bg-[#252322] border-[#5A5759]/30 overflow-hidden space-y-3">
              <CardHeader className="py-3 px-4 border-b border-[#5A5759]/30 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xs font-bold">
                    {locale === "ar" ? "تقرير عمليات الحملات والمراسلات" : "Campaign & Messaging Operations Report"}
                  </CardTitle>
                  <p className="text-[10px] text-[#A9A4A6] mt-0.5">
                    {locale === "ar"
                      ? "حالة الإرسال وحجم الجمهور المستهدف ومستوى مزودي الخدمة (Fail-Closed)"
                      : "Dispatch status, target audience size, and fail-closed provider state"}
                  </p>
                </div>
                <Badge variant="neutral" className="text-[10px]">
                  {locale === "ar" ? "مزودو الخدمة غير نشطين" : "Providers Inactive"}
                </Badge>
              </CardHeader>
              <div className="p-3">
                {campaigns.length === 0 ? (
                  <p className="text-[11px] text-[#A9A4A6] text-center py-4">
                    {locale === "ar" ? "لا توجد حملات مسجلة لهذه الفعالية بعد." : "No message campaigns recorded for this event yet."}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px]">
                      <thead className="bg-[#1B1B1B] text-[#D4D0CD]">
                        <tr>
                          <th className="p-2 text-start">{locale === "ar" ? "الحملة" : "Campaign"}</th>
                          <th className="p-2 text-start">{locale === "ar" ? "القناة" : "Channel"}</th>
                          <th className="p-2 text-start">{locale === "ar" ? "الحالة" : "Status"}</th>
                          <th className="p-2 text-start">{locale === "ar" ? "المستهدفون" : "Recipients"}</th>
                          <th className="p-2 text-start">{locale === "ar" ? "تم الإرسال" : "Sent"}</th>
                          <th className="p-2 text-start">{locale === "ar" ? "التعثر" : "Failed"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#5A5759]/20">
                        {campaigns.map((camp: any) => (
                          <tr key={camp.id} className="hover:bg-[#1B1B1B]/40">
                            <td className="p-2 font-medium text-white">{camp.name || "حملة مراسلة"}</td>
                            <td className="p-2 text-[#BC9368] font-mono">{camp.channel}</td>
                            <td className="p-2">
                              <Badge variant={camp.status === "COMPLETED" ? "success" : camp.status === "FAILED" ? "danger" : "neutral"} className="text-[10px]">
                                {camp.status}
                              </Badge>
                            </td>
                            <td className="p-2 font-mono text-white">{camp.totalRecipients || camp.recipientsCount || 0}</td>
                            <td className="p-2 font-mono text-[#34C759]">{camp.sentCount || 0}</td>
                            <td className="p-2 font-mono text-[#FF3B30]">{camp.failedCount || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
