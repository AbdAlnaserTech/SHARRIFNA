"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  StatCard,
  StatusBadge,
  Badge,
  Alert,
  ConfirmationDialog,
} from "@sharrifna/ui";
import {
  Users,
  Crown,
  Loader2,
  Ticket,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  RefreshCw,
  Copy,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  Send,
  Calendar,
  MapPin,
  ExternalLink,
  DollarSign,
  AlertCircle,
  Activity,
  Layers,
} from "lucide-react";
import { PlanCheckoutModal } from "@/components/PlanCheckoutModal";

interface EventCommandCenterProps {
  eventId: string;
  onNavigateTab: (tabId: string) => void;
  onEventUpdated?: () => void;
}

export function EventCommandCenter({ eventId, onNavigateTab, onEventUpdated }: EventCommandCenterProps) {
  const { locale, direction } = useDirection();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState(false);
  const [duplicateSuccessMessage, setDuplicateSuccessMessage] = useState<string | null>(null);
  const [billing, setBilling] = useState<any>(null);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);

  const loadBilling = async (orgId: string) => {
    try {
      const res = await fetch(`/api/v1/organizations/${orgId}/billing`);
      if (res.ok) {
        const json = await res.json();
        setBilling(json.data);
      }
    } catch (err) {
      console.error("Failed to load organization billing summary", err);
    }
  };

  const loadData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/command-center`);
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
        if (json.data?.event?.organizationId) {
          loadBilling(json.data.event.organizationId);
        }
      }
    } catch (err) {
      console.error("Failed to load command center data", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // Poll every 15 seconds for live field operations updates
    const interval = setInterval(() => {
      loadData(true);
    }, 15000);
    return () => clearInterval(interval);
  }, [eventId]);

  const handleDuplicateEvent = async () => {
    setIsDuplicating(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: `${data.event.name} (${locale === "ar" ? "نسخة" : "Copy"})` }),
      });
      if (res.ok) {
        const json = await res.json();
        setShowDuplicateDialog(false);
        setDuplicateSuccessMessage(
          locale === "ar"
            ? `تم استنساخ الفعالية كمسودة جديدة بنجاح (المعرف: ${json.data.slug})`
            : `Event duplicated successfully as draft (slug: ${json.data.slug})`
        );
        if (onEventUpdated) onEventUpdated();
      }
    } catch (err) {
      console.error("Duplication failed", err);
    } finally {
      setIsDuplicating(false);
    }
  };

  if (isLoading || !data) {
    return (
      <div className="p-12 text-center space-y-3 bg-[#252322] rounded-2xl border border-[#5A5759]/30">
        <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
        <p className="text-xs text-[#D4D0CD]">
          {locale === "ar" ? "جارٍ جمع مؤشرات مركز العمليات الميدانية..." : "Compiling Event Command Center telemetry..."}
        </p>
      </div>
    );
  }

  const { event, kpis, funnels, capacity, readiness, alerts, recentActivity } = data;

  return (
    <div className="space-y-6 text-start">
      {/* 1. Command Center Top Actions & Status Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#252322] p-4 rounded-2xl border border-[#BC9368]/40 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/30 flex items-center justify-center text-[#BC9368]">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#FFFFFF] font-arabic">
                {locale === "ar" ? "مركز العمليات والمؤشرات الحية" : "Live Event Command Center"}
              </h2>
              <span className="text-[10px] font-mono text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded border border-[#34C759]/30">
                LIVE DB TRUTH
              </span>
            </div>
            <p className="text-xs text-[#D4D0CD]">
              {event.isPublished
                ? locale === "ar"
                  ? "الفعالية منشورة ومجهزة للتحضير واستقبال الضيوف"
                  : "Event is published live and accepting attendance"
                : locale === "ar"
                ? "مسودة غير منشورة بعد — يتم احتساب المؤشرات من السجلات المحفوظة"
                : "Draft state — Telemetry calculated from stored records"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadData(true)}
            isLoading={isRefreshing}
            className="text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 me-1.5" />
            <span>{locale === "ar" ? "تحديث المؤشرات" : "Refresh"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowDuplicateDialog(true)}
            className="text-xs"
          >
            <Copy className="w-3.5 h-3.5 me-1.5 text-[#BC9368]" />
            <span>{locale === "ar" ? "استنساخ الإعدادات" : "Duplicate Event"}</span>
          </Button>
        </div>
      </div>

      {duplicateSuccessMessage && (
        <Alert variant="success" onDismiss={() => setDuplicateSuccessMessage(null)}>
          {duplicateSuccessMessage}
        </Alert>
      )}

      {/* Active Plan & Entitlements Card */}
      <div className="bg-[#252322] p-4 rounded-2xl border border-[#5A5759]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368] shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#D4D0CD] font-medium">
                {locale === "ar" ? "باقة الفعالية والاشتراك الحالي:" : "Current Active Plan:"}
              </span>
              <Badge variant="gold" className="text-xs">
                {billing?.subscription?.plan?.name || "Economy (49 ر.س)"}
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#A9A4A6] flex-wrap">
              <span>
                {locale === "ar" ? "سعة الضيوف: " : "Guests Quota: "}
                <strong className="text-white">{data.kpis?.invitedGuests || 0} / {billing?.usage?.guests?.max || 50}</strong>
              </span>
              <span>•</span>
              <span>
                {locale === "ar" ? "رصيد الذكاء الاصطناعي: " : "AI Credits: "}
                <strong className="text-white">{billing?.usage?.aiCredits?.balance ?? 5}</strong>
              </span>
              <span>•</span>
              <span>
                {locale === "ar" ? "قوالب مميزة: " : "Premium Templates: "}
                <strong className={billing?.features?.premiumTemplates ? "text-emerald-400" : "text-[#ABA49D]"}>
                  {billing?.features?.premiumTemplates ? (locale === "ar" ? "مفعلة" : "Active") : (locale === "ar" ? "غير مشمولة" : "Inactive")}
                </strong>
              </span>
              <span>•</span>
              <span>
                {locale === "ar" ? "بيع التذاكر: " : "Paid Ticketing: "}
                <strong className={billing?.features?.paidTickets ? "text-emerald-400" : "text-[#ABA49D]"}>
                  {billing?.features?.paidTickets ? (locale === "ar" ? "مفعلة" : "Active") : (locale === "ar" ? "غير مشمولة" : "Inactive")}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsPlanModalOpen(true)}
          className="border-[#BC9368]/50 text-[#D5B490] hover:text-[#FFFFFF] hover:border-[#BC9368] text-xs shrink-0"
        >
          <Crown className="w-3.5 h-3.5 me-1.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "ترقية الباقة والاشتراك" : "Upgrade Plan"}</span>
        </Button>
      </div>

      {/* 2. Deterministic Operational Alerts */}
      {alerts && alerts.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#D4D0CD]">
            <AlertCircle className="w-4 h-4 text-[#FF9500]" />
            <span>{locale === "ar" ? "تنبيهات تشغيلية تتطلب المتابعة:" : "Operational Alerts Requiring Attention:"}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {alerts.map((alert: any) => (
              <div
                key={alert.id}
                className={`p-3.5 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                  alert.type === "CRITICAL"
                    ? "bg-[#FF3B30]/10 border-[#FF3B30]/40 text-[#FFFFFF]"
                    : alert.type === "WARNING"
                    ? "bg-[#FF9500]/10 border-[#FF9500]/40 text-[#FFFFFF]"
                    : "bg-[#0C0A0A] border-[#5A5759]/40 text-[#D4D0CD]"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        alert.type === "CRITICAL"
                          ? "bg-[#FF3B30]"
                          : alert.type === "WARNING"
                          ? "bg-[#FF9500]"
                          : "bg-[#BC9368]"
                      }`}
                    />
                    <span className="font-arabic">{locale === "ar" ? alert.titleAr : alert.titleEn}</span>
                  </div>
                  <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                    {locale === "ar" ? alert.messageAr : alert.messageEn}
                  </p>
                </div>

                {alert.actionTab && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onNavigateTab(alert.actionTab)}
                    className="shrink-0 text-[11px] h-7 px-2.5 bg-[#1B1B1B]"
                  >
                    <span>{locale === "ar" ? "متابعة" : "Action"}</span>
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Canonical Actionable KPIs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          label={locale === "ar" ? "إجمالي المدعوين" : "Invited"}
          value={kpis.invitedGuests}
          icon={<Users className="w-3.5 h-3.5" />}
          subtitle={locale === "ar" ? `${kpis.rsvpPending} بالانتظار` : `${kpis.rsvpPending} pending`}
        />

        <StatCard
          label={locale === "ar" ? "الحضور المؤكد" : "Confirmed"}
          value={kpis.confirmedHeadcount}
          icon={<CheckCircle2 className="w-3.5 h-3.5" />}
          subtitle={locale === "ar" ? `${kpis.rsvpConfirmed} ضيف + مرافقين` : `${kpis.rsvpConfirmed} + companions`}
          variant="gold"
        />

        <StatCard
          label={locale === "ar" ? "التذاكر المصدرة" : "Tickets"}
          value={kpis.ticketsIssued || kpis.registrations}
          icon={<Ticket className="w-3.5 h-3.5" />}
          subtitle={locale === "ar" ? `${kpis.paidOrders} طلبات مدفوعة` : `${kpis.paidOrders} paid orders`}
        />

        <StatCard
          label={locale === "ar" ? "حضور البوابات" : "Checked In"}
          value={kpis.checkedIn}
          icon={<QrCode className="w-3.5 h-3.5" />}
          subtitle={locale === "ar" ? `نسبة الحضور: ${kpis.attendanceRate}%` : `${kpis.attendanceRate}% attendance`}
          variant={kpis.attendanceRate > 50 ? "gold" : "default"}
        />

        <StatCard
          label={locale === "ar" ? "نسبة الإشغال" : "Occupancy"}
          value={`${capacity.occupancyPercentage}%`}
          icon={<TrendingUp className="w-3.5 h-3.5" />}
          subtitle={locale === "ar" ? `المتبقي: ${capacity.availableInventory}` : `${capacity.availableInventory} left`}
          variant={capacity.occupancyPercentage >= 90 ? "gold" : "default"}
        />

        <StatCard
          label={locale === "ar" ? "جاهزية المناسبة" : "Readiness"}
          value={`${readiness.score}%`}
          icon={<ShieldCheck className="w-3.5 h-3.5" />}
          subtitle={locale === "ar" ? "وفق المعايير الرسمية" : "Operational score"}
          variant="gold"
        />
      </div>

      {/* 4. Operational Funnels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RSVP Operational Funnel */}
        <Card className="space-y-4">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{locale === "ar" ? "مسار دعوات وتأكيدات الحضور (RSVP Funnel)" : "RSVP Funnel"}</CardTitle>
                <CardDescription>
                  {locale === "ar" ? "تتبع استجابات الضيوف من واقع قاعدة البيانات" : "Guest response stages from DB truth"}
                </CardDescription>
              </div>
              <Badge variant="gold">
                {locale === "ar" ? `التحويل: ${funnels.rsvp.conversionRate}%` : `${funnels.rsvp.conversionRate}% Conv.`}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            {funnels.rsvp.invited === 0 ? (
              <div className="p-8 text-center text-[#ABA49D] border border-dashed border-[#5A5759]/30 rounded-xl">
                {locale === "ar" ? "لم يتم إضافة ضيوف بعد" : "No guests invited yet"}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="space-y-1">
                  <div className="flex justify-between text-[#D4D0CD]">
                    <span>{locale === "ar" ? "المدعوون (إجمالي القائمة):" : "Invited (Total):"}</span>
                    <span className="font-mono font-bold text-white">{funnels.rsvp.invited} (100%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1B1B1B] overflow-hidden">
                    <div className="h-full bg-[#5A5759]" style={{ width: "100%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[#D4D0CD]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#34C759]" />
                      <span>{locale === "ar" ? "أكدوا الحضور (Confirmed):" : "Confirmed:"}</span>
                    </span>
                    <span className="font-mono font-bold text-[#34C759]">
                      {funnels.rsvp.confirmed} ({funnels.rsvp.conversionRate}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1B1B1B] overflow-hidden">
                    <div
                      className="h-full bg-[#34C759]"
                      style={{ width: `${Math.min(100, funnels.rsvp.conversionRate)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[#D4D0CD]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#FF9500]" />
                      <span>{locale === "ar" ? "قيد الانتظار (Pending):" : "Pending:"}</span>
                    </span>
                    <span className="font-mono font-bold text-[#FF9500]">
                      {funnels.rsvp.pending} ({funnels.rsvp.invited > 0 ? Math.round((funnels.rsvp.pending / funnels.rsvp.invited) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1B1B1B] overflow-hidden">
                    <div
                      className="h-full bg-[#FF9500]"
                      style={{
                        width: `${funnels.rsvp.invited > 0 ? Math.round((funnels.rsvp.pending / funnels.rsvp.invited) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[#D4D0CD]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#FF3B30]" />
                      <span>{locale === "ar" ? "معتذرون (Declined):" : "Declined:"}</span>
                    </span>
                    <span className="font-mono font-bold text-[#FF3B30]">
                      {funnels.rsvp.declined} ({funnels.rsvp.invited > 0 ? Math.round((funnels.rsvp.declined / funnels.rsvp.invited) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1B1B1B] overflow-hidden">
                    <div
                      className="h-full bg-[#FF3B30]"
                      style={{
                        width: `${funnels.rsvp.invited > 0 ? Math.round((funnels.rsvp.declined / funnels.rsvp.invited) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Capacity & Attendance Live Intelligence */}
        <Card className="space-y-4">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{locale === "ar" ? "الطاقة الاستيعابية والحضور الميداني" : "Capacity & Attendance"}</CardTitle>
                <CardDescription>
                  {locale === "ar" ? "متابعة السعة المتاحة وعمليات التحضير الفعلية" : "Committed capacity vs field check-ins"}
                </CardDescription>
              </div>
              <Badge variant={capacity.occupancyPercentage >= 90 ? "warning" : "neutral"}>
                {locale === "ar" ? `الإشغال: ${capacity.occupancyPercentage}%` : `${capacity.occupancyPercentage}% Occupancy`}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <span className="text-[#ABA49D] block mb-0.5">{locale === "ar" ? "السعة الكلية المقررة" : "Total Capacity"}</span>
                <span className="text-base font-bold text-white font-mono">{capacity.eventCapacity || "مفتوحة"}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <span className="text-[#ABA49D] block mb-0.5">{locale === "ar" ? "المقاعد المتاحة" : "Available Seats"}</span>
                <span className="text-base font-bold text-[#34C759] font-mono">{capacity.availableInventory}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#5A5759]/20">
              <div className="flex justify-between items-center text-[#D4D0CD]">
                <span>{locale === "ar" ? "حضور البوابات الفعلي:" : "Gate Checked In:"}</span>
                <span className="font-mono font-bold text-[#BC9368]">{capacity.checkedInAttendees}</span>
              </div>
              <div className="flex justify-between items-center text-[#D4D0CD]">
                <span>{locale === "ar" ? "نسبة الحضور الميداني:" : "Attendance Rate:"}</span>
                <span className="font-mono font-bold text-white">{kpis.attendanceRate}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#1B1B1B] overflow-hidden">
                <div
                  className="h-full bg-[#BC9368] transition-all duration-300"
                  style={{ width: `${Math.min(100, kpis.attendanceRate)}%` }}
                />
              </div>
            </div>

            {event.accessModel === "TICKETED" && (
              <div className="p-3 rounded-xl bg-[#0C0A0A] border border-[#BC9368]/30 space-y-1.5">
                <div className="flex justify-between text-[#D4D0CD]">
                  <span>{locale === "ar" ? "إجمالي مبيعات التذاكر:" : "Gross Ticket Sales:"}</span>
                  <span className="font-mono font-bold text-[#FFFFFF]">
                    {(funnels.commerce.grossRevenueMinor / 100).toFixed(2)} SAR
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-[#ABA49D]">
                  <span>{locale === "ar" ? "صافي العمليات بعد الرسوم وضريبة القيمة المضافة:" : "Net after Fees & VAT:"}</span>
                  <span className="font-mono text-[#34C759]">
                    {(funnels.commerce.netRevenueMinor / 100).toFixed(2)} SAR
                  </span>
                </div>
              </div>
            )}

            {/* Live Gate Distribution */}
            {data.gateFlow?.gateDistribution && data.gateFlow.gateDistribution.length > 0 && (
              <div className="pt-2 border-t border-[#5A5759]/20 space-y-1.5">
                <span className="text-[11px] font-semibold text-[#A9A4A6] block">
                  {locale === "ar" ? "توزيع الحضور حسب البوابات:" : "Gate Distribution:"}
                </span>
                <div className="space-y-1">
                  {data.gateFlow.gateDistribution.map((gd: any) => (
                    <div key={gd.gateId} className="flex justify-between items-center text-[11px] text-[#D4D0CD]">
                      <span>{gd.gateName}</span>
                      <span className="font-mono font-medium text-white">{gd.count} ({gd.percentage}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Recent Arrivals */}
            {data.gateFlow?.recentArrivals && data.gateFlow.recentArrivals.length > 0 && (
              <div className="pt-2 border-t border-[#5A5759]/20 space-y-1.5">
                <span className="text-[11px] font-semibold text-[#A9A4A6] block">
                  {locale === "ar" ? "آخر الواصلين ميدانياً:" : "Recent Arrivals:"}
                </span>
                <div className="space-y-1">
                  {data.gateFlow.recentArrivals.slice(0, 3).map((ra: any) => (
                    <div key={ra.id} className="flex justify-between items-center text-[10px] text-[#A9A4A6] bg-[#1B1B1B] p-1.5 rounded border border-[#5A5759]/20">
                      <span className="text-white font-medium">{ra.attendeeName}</span>
                      <span>{ra.gateName} • {new Date(ra.checkedInAt).toLocaleTimeString(locale === "ar" ? "ar-SA" : "en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 5. Readiness Checklist & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event Readiness Score Checklist */}
        <Card className="space-y-4">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{locale === "ar" ? "قائمة جاهزية الفعالية" : "Readiness Checklist"}</CardTitle>
              <span className="text-xs font-mono font-bold text-[#BC9368]">{readiness.score}%</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {readiness.checklist.map((item: any) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2 rounded-lg bg-[#1B1B1B] border border-[#5A5759]/20"
              >
                <div className="flex items-center gap-2">
                  {item.isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-[#5A5759] shrink-0" />
                  )}
                  <span className={item.isCompleted ? "text-white" : "text-[#ABA49D]"}>
                    {locale === "ar" ? item.labelAr : item.labelEn}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.phase && (
                    <span className="text-[9px] text-[#A9A4A6] bg-[#252322] px-1.5 py-0.5 rounded border border-[#5A5759]/30">
                      {item.phase === "BEFORE_PUBLISH"
                        ? locale === "ar" ? "قبل النشر" : "Pre-Publish"
                        : item.phase === "BEFORE_EVENT_DAY"
                        ? locale === "ar" ? "قبل الفعالية" : "Pre-Event"
                        : locale === "ar" ? "يوم الفعالية" : "Event Day"}
                    </span>
                  )}
                  <Badge variant={item.isCompleted ? "success" : "neutral"} className="text-[10px] px-1.5 py-0">
                    {item.isCompleted ? (locale === "ar" ? "مكتمل" : "Done") : locale === "ar" ? "متبقي" : "Pending"}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Real Audit Activity Timeline */}
        <Card className="lg:col-span-2 space-y-4">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{locale === "ar" ? "سجل النشاط الميداني الأخير" : "Recent Activity Log"}</CardTitle>
                <CardDescription>
                  {locale === "ar" ? "آخر العمليات المسجلة في سجل التدقيق الرسمي" : "Latest actions logged in audit trail"}
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigateTab("reports")}
                className="text-xs"
              >
                <span>{locale === "ar" ? "التقرير الكامل" : "Full Logs"}</span>
                <ChevronRight className="w-3.5 h-3.5 ms-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {recentActivity && recentActivity.length > 0 ? (
              <div className="space-y-2">
                {recentActivity.slice(0, 7).map((act: any) => (
                  <div
                    key={act.id}
                    className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/20 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-[#BC9368]" />
                      <div>
                        <span className="font-semibold text-white block">
                          {locale === "ar" ? act.titleAr : act.titleEn}
                        </span>
                        <span className="text-[10px] text-[#ABA49D] block">{act.description}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#D4D0CD] shrink-0">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-8 text-[#ABA49D]">
                {locale === "ar" ? "لا توجد أنشطة مسجلة بعد" : "No recent activity recorded yet"}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Modal for Event Duplication */}
      <ConfirmationDialog
        isOpen={showDuplicateDialog}
        title={locale === "ar" ? "استنساخ إعدادات الفعالية" : "Duplicate Event Settings"}
        description={
          locale === "ar"
            ? "سيتم إنشاء مسودة جديدة تماماً تحمل نفس الهوية البصرية وجدول المواعيد وفئات التذاكر. لن يتم نسخ أي ضيوف أو طلبات أو تذاكر أو سجلات تدقيق سابقة."
            : "Creates a brand new DRAFT with the same brand palette, schedule, and ticket structures. No guests, orders, check-ins, or credentials will be copied."
        }
        confirmLabel={locale === "ar" ? "نعم، أنشئ مسودة جديدة" : "Confirm Duplicate"}
        cancelLabel={locale === "ar" ? "إلغاء" : "Cancel"}
        variant="primary"
        isLoading={isDuplicating}
        onConfirm={handleDuplicateEvent}
        onClose={() => setShowDuplicateDialog(false)}
      />

      {/* Plan Checkout Modal */}
      {data?.event?.organizationId && (
        <PlanCheckoutModal
          isOpen={isPlanModalOpen}
          onClose={() => setIsPlanModalOpen(false)}
          organizationId={data.event.organizationId}
          currentPlanCode={billing?.subscription?.plan?.code || "B2C_ECONOMY"}
          onSuccess={() => {
            loadData(true);
            if (onEventUpdated) onEventUpdated();
          }}
        />
      )}
    </div>
  );
}
