"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { TeamMembersTriggerAndModal } from "@/components/TeamMembersPanel";
import { TopToast } from "@/components/ui/TopToast";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  EmptyState,
  Badge,
  StatCard,
  StatusBadge,
} from "@sharrifna/ui";
import {
  Calendar,
  Plus,
  Users,
  QrCode,
  TrendingUp,
  Sparkles,
  FolderOpen,
  ArrowRight,
  ArrowLeft,
  Mail,
  Ticket,
  BarChart3,
  Home,
  Layers,
  Menu,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  MapPin,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [user, setUser] = useState<any>(null);
  const [organization, setOrganization] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [checklistCollapsed, setChecklistCollapsed] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const isPlatformAdmin = ["SUPER_ADMIN", "ADMIN", "SUPPORT", "ANALYST"].includes(
    user?.platformRole || ""
  );
  const activeOrgRole = organization?.role as "OWNER" | "ORGANIZER" | "STAFF" | undefined;

  const formatEventDate = (evt: any, withTime = false) => {
    const raw = evt?.startDateTime || evt?.startDate;
    if (!raw) return "—";
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return "—";
    return parsed.toLocaleDateString(
      locale === "ar" ? "ar-SA" : "en-US",
      withTime ? { month: "short", day: "numeric", year: "numeric" } : undefined
    );
  };

  useEffect(() => {
    async function loadDashboard() {
      try {
        const authRes = await fetch("/api/v1/auth/me");
        if (!authRes.ok) {
          router.push("/login");
          return;
        }
        const authData = await authRes.json();
        setUser(authData.data.user);
        setOrganization(authData.data.organization);

        const eventsRes = await fetch("/api/v1/events");
        if (eventsRes.ok) {
          const eventsData = await eventsRes.json();
          setEvents(eventsData.data || []);
        } else {
          setToast({
            message: locale === "ar" ? "تعذّر تحديث قائمة المناسبات الآن، حاول مجدداً." : "Could not load events right now.",
            type: "error",
          });
        }
      } catch {
        setToast({
          message: locale === "ar" ? "حدث خطأ في الاتصال أثناء تحميل لوحة التحكم." : "Network issue loading dashboard.",
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboard();
  }, [router]);

  const publishedEvents = events.filter((e) => e.status === "PUBLISHED");
  const draftEvents = events.filter((e) => e.status === "DRAFT");
  const totalGuests = events.reduce((acc, curr) => acc + (curr._count?.guests || 0), 0);
  const primaryEvent = events[0] || null;
  const hasStyledInvite = Boolean(primaryEvent?.invitation || publishedEvents.length > 0);

  const onboardingSteps = [
    {
      id: "theme",
      done: events.length > 0,
      titleAr: "١. اختيار القالب وإنشاء المناسبة",
      titleEn: "1. Choose Theme & Create Event",
      descAr: "حدّد نوع المناسبة والقالب الملكي المناسب.",
      descEn: "Pick an occasion type and royal stationery theme.",
      href: primaryEvent ? `/events/${primaryEvent.id}?tab=invitation` : "/templates",
      ctaAr: primaryEvent ? "معاينة القالب" : "استعراض القوالب",
      ctaEn: primaryEvent ? "View Theme" : "Browse Themes",
    },
    {
      id: "copy",
      done: hasStyledInvite,
      titleAr: "٢. تخصيص النصوص والفيديو",
      titleEn: "2. Customize Copy & Video Reel",
      descAr: "أضف أسماء أصحاب المناسبة وصغ الدعوة وفيديو الريلز.",
      descEn: "Add names, poetic invitation copy & cinema reel.",
      href: primaryEvent ? `/events/${primaryEvent.id}?tab=invitation` : "/#ai-concierge",
      ctaAr: "فتح الاستوديو",
      ctaEn: "Open Studio",
    },
    {
      id: "guests",
      done: totalGuests > 0,
      titleAr: "٣. استيراد قائمة الضيوف",
      titleEn: "3. Import Guest List",
      descAr: "أضف المدعوين وتحديد عدد المرافقين لكل دعوة.",
      descEn: "Add VIP guests and companion allowances.",
      href: primaryEvent ? `/events/${primaryEvent.id}?tab=guests` : "/events/new",
      ctaAr: "إدارة الضيوف",
      ctaEn: "Manage Guests",
    },
    {
      id: "launch",
      done: publishedEvents.length > 0,
      titleAr: "٤. النشر وإرسال روابط واتساب",
      titleEn: "4. Publish & Share WhatsApp Links",
      descAr: "انشر المناسبة وشارك رابط التهنئة والدخول لكل ضيف.",
      descEn: "Publish live and dispatch personal guest links.",
      href: primaryEvent ? `/events/${primaryEvent.id}?tab=communications` : "/events/new",
      ctaAr: "النشر والإرسال",
      ctaEn: "Launch & Send",
    },
  ];
  const completedOnboardingCount = onboardingSteps.filter((s) => s.done).length;

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col pb-20 md:pb-8">
      <Navigation />
      <TopToast
        message={toast?.message || null}
        type={toast?.type || "info"}
        onDismiss={() => setToast(null)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-8 space-y-8">
        {/* Welcome & Context Header */}
        <div className="rounded-2xl bg-gradient-to-r from-[#252322] via-[#2F2C2B] to-[#252322] border border-[#BC9368]/30 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-[0_4px_25px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-4 text-start">
            <div className="w-14 h-14 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center p-2 shadow-inner shrink-0">
              <BrandLogo variant="icon" width={32} height={42} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] font-arabic">
                  {locale === "ar" ? "لوحة التحكم التنفيذية" : "Executive Dashboard"}
                </h1>
                <Badge variant="gold">
                  {organization?.name || (locale === "ar" ? "المساحة الفاخرة" : "VIP Workspace")}
                </Badge>
                {activeOrgRole && (
                  <Badge variant="neutral">
                    {activeOrgRole === "OWNER"
                      ? locale === "ar"
                        ? "مالك الحساب"
                        : "OWNER"
                      : activeOrgRole === "ORGANIZER"
                      ? locale === "ar"
                        ? "منظم مناسبات"
                        : "ORGANIZER"
                      : locale === "ar"
                      ? "مشرف بوابة"
                      : "STAFF"}
                  </Badge>
                )}
                <TeamMembersTriggerAndModal
                  organizationId={organization?.id}
                  currentRole={activeOrgRole}
                  isPlatformAdmin={isPlatformAdmin}
                  locale={locale}
                />
                {isPlatformAdmin && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                  >
                    {locale === "ar" ? "لوحة مدير المنصة" : "Platform Admin Console"}
                  </Link>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#D4D0CD]">
                {user
                  ? locale === "ar"
                    ? `مرحباً ${user.fullName}، أدر مناسباتك، دعواتك، وضيوفك بكل سهولة واحترافية.`
                    : `Welcome back, ${user.fullName}. Manage your luxury occasions, guest RSVPs, and gate inflow.`
                  : locale === "ar"
                  ? "إدارة المناسبات ومتابعة تأكيدات الحضور بكل احترافية"
                  : "Manage events and guest confirmations seamlessly"}
              </p>
            </div>
          </div>

          <Link href="/events/new" className="w-full sm:w-auto">
            <Button
              size="md"
              className="w-full sm:w-auto bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-sm px-6 py-3 rounded-xl shadow-[0_2px_15px_rgba(188,147,104,0.3)] hover:shadow-[0_4px_20px_rgba(188,147,104,0.5)]"
            >
              <Plus className="w-4 h-4 me-1.5" />
              {locale === "ar" ? "إنشاء مناسبة جديدة" : "Create New Event"}
            </Button>
          </Link>
        </div>

        {/* Onboarding Checklist Card (4-Step Visual Journey for Organizers) */}
        {!isLoading && !checklistCollapsed && (
          <div
            data-testid="dashboard-onboarding-checklist"
            className="rounded-2xl bg-gradient-to-b from-[#231F1B] to-[#191614] border border-[#BC9368]/40 p-5 sm:p-6 space-y-4 shadow-xl text-start"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#D5B490]">
                  <Sparkles className="w-4 h-4 text-[#BC9368]" />
                  <span>
                    {locale === "ar"
                      ? `مسار إطلاق مناسبتك — ${completedOnboardingCount} من ٤ خطوات مكتملة`
                      : `Launch Checklist — ${completedOnboardingCount} of 4 steps complete`}
                  </span>
                </div>
                <div className="w-48 sm:w-64 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#BC9368] to-emerald-400 transition-all duration-500"
                    style={{ width: `${(completedOnboardingCount / 4) * 100}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setChecklistCollapsed(true)}
                className="text-xs font-semibold text-[#ABA49D] hover:text-white transition cursor-pointer"
              >
                {locale === "ar" ? "إخفاء التوجيه" : "Hide Checklist"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {onboardingSteps.map((step) => (
                <Link
                  key={step.id}
                  href={step.href}
                  className={`rounded-xl p-3.5 border transition flex flex-col justify-between gap-2 ${
                    step.done
                      ? "bg-emerald-950/20 border-emerald-500/35 hover:border-emerald-400/60"
                      : "bg-[#1D1916] border-[#BC9368]/30 hover:border-[#BC9368]"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold font-arabic ${step.done ? "text-emerald-300" : "text-white"}`}>
                        {locale === "ar" ? step.titleAr : step.titleEn}
                      </span>
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${step.done ? "text-emerald-400" : "text-[#ABA49D]/50"}`}
                      />
                    </div>
                    <p className="text-[11px] text-[#D4D0CD]/85 leading-relaxed">
                      {locale === "ar" ? step.descAr : step.descEn}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-[#BC9368]">
                    {locale === "ar" ? `${step.ctaAr} ←` : `${step.ctaEn} →`}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 4 Key StatCards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label={locale === "ar" ? "المناسبات المسجلة" : "Total Events"}
            value={events.length}
            icon={<Calendar className="w-5 h-5" />}
            subtitle={locale === "ar" ? "مزامنة سحابية فورية" : "Real-time cloud sync"}
            variant="default"
          />

          <StatCard
            label={locale === "ar" ? "المناسبات المنشورة" : "Published Events"}
            value={publishedEvents.length}
            icon={<Sparkles className="w-5 h-5" />}
            subtitle={locale === "ar" ? "جاهزة لاستقبال الضيوف" : "Ready for attendees"}
            variant="gold"
          />

          <StatCard
            label={locale === "ar" ? "إجمالي المدعوين والمؤكدين" : "Registered Guests"}
            value={totalGuests}
            icon={<Users className="w-5 h-5" />}
            subtitle={locale === "ar" ? "عبر كافة المناسبات" : "Across all active events"}
            variant="default"
          />

          <StatCard
            label={locale === "ar" ? "معدل حضور البوابات" : "Live Gate Inflow"}
            value={publishedEvents.length > 0 ? "—" : "0%"}
            icon={<TrendingUp className="w-5 h-5" />}
            subtitle={locale === "ar" ? "يحسب عند بدء مسح البوابات" : "Real-time gate scans"}
            variant="default"
          />
        </div>

        {/* Core Quick Action Cards Grid (5 Core Tools) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#D5B490] uppercase tracking-wider font-arabic text-start">
              {locale === "ar" ? "الإجراءات والأدوات السريعة" : "Quick Actions & Tools"}
            </h2>
            <span className="text-xs text-[#ABA49D] font-medium">
              {locale === "ar" ? "الأدوات الأساسية لإدارة مناسبتك" : "Essential organizer tools"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Action 1: Create Invitation */}
            <Link href="/events/new" className="block group">
              <div className="h-full p-4 sm:p-5 rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] hover:bg-[#2F2C2B] transition-all flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] text-[#BC9368] transition-all">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#FFFFFF] mb-1 font-arabic group-hover:text-[#D5B490]">
                  {locale === "ar" ? "إنشاء دعوة" : "Create Invite"}
                </h3>
                <p className="text-[11px] text-[#D4D0CD]/70 leading-tight">
                  {locale === "ar" ? "تصميم ذكي بالذكاء الاصطناعي" : "AI Design Studio"}
                </p>
              </div>
            </Link>

            {/* Action 2: Guest Management */}
            <Link
              href={events.length > 0 ? `/events/${events[0].id}?tab=guests` : "/events/new"}
              className="block group"
            >
              <div className="h-full p-4 sm:p-5 rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] hover:bg-[#2F2C2B] transition-all flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] text-[#BC9368] transition-all">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#FFFFFF] mb-1 font-arabic group-hover:text-[#D5B490]">
                  {locale === "ar" ? "إدارة الضيوف" : "Guest Management"}
                </h3>
                <p className="text-[11px] text-[#D4D0CD]/70 leading-tight">
                  {locale === "ar" ? "تتبع الردود والمرافقين" : "RSVP & Companions"}
                </p>
              </div>
            </Link>

            {/* Action 3: Access Passes & Tickets */}
            <Link
              href={events.length > 0 ? `/events/${events[0].id}?tab=tickets` : "/events/new"}
              className="block group"
            >
              <div className="h-full p-4 sm:p-5 rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] hover:bg-[#2F2C2B] transition-all flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] text-[#BC9368] transition-all">
                  <Ticket className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#FFFFFF] mb-1 font-arabic group-hover:text-[#D5B490]">
                  {locale === "ar" ? "بطاقات الدخول" : "Access Passes"}
                </h3>
                <p className="text-[11px] text-[#D4D0CD]/70 leading-tight">
                  {locale === "ar" ? "تذاكر وفئات الحضور" : "Tickets & Tiers"}
                </p>
              </div>
            </Link>

            {/* Action 4: Live Attendance Tracking / Gate Scanner */}
            <Link
              href={events.length > 0 ? `/events/${events[0].id}/gate` : "/events/new"}
              className="block group"
            >
              <div className="h-full p-4 sm:p-5 rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] hover:bg-[#2F2C2B] transition-all flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] text-[#BC9368] transition-all">
                  <QrCode className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#FFFFFF] mb-1 font-arabic group-hover:text-[#D5B490]">
                  {locale === "ar" ? "متابعة الحضور" : "Live Gate"}
                </h3>
                <p className="text-[11px] text-[#D4D0CD]/70 leading-tight">
                  {locale === "ar" ? "فحص البوابات ومسح QR" : "Scanner & Inflow"}
                </p>
              </div>
            </Link>

            {/* Action 5: Reports & Analytics */}
            <Link
              href={events.length > 0 ? `/events/${events[0].id}?tab=reports` : "/events/new"}
              className="block group col-span-2 sm:col-span-1"
            >
              <div className="h-full p-4 sm:p-5 rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] hover:bg-[#2F2C2B] transition-all flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] text-[#BC9368] transition-all">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#FFFFFF] mb-1 font-arabic group-hover:text-[#D5B490]">
                  {locale === "ar" ? "التقارير والتحليلات" : "Analytics"}
                </h3>
                <p className="text-[11px] text-[#D4D0CD]/70 leading-tight">
                  {locale === "ar" ? "إحصائيات وتصدير شامل" : "Operational Data"}
                </p>
              </div>
            </Link>
          </div>
        </div>

        {/* Section 1: Active & Published Events */}
        <div className="space-y-4 text-start">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#FFFFFF] font-arabic flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>{locale === "ar" ? "المناسبات النشطة والمنشورة" : "Active & Published Events"}</span>
              </h2>
              <p className="text-xs text-[#D4D0CD] mt-0.5">
                {locale === "ar"
                  ? "مناسبات جاهزة وتستقبل تأكيدات الضيوف وحجوزات التذاكر"
                  : "Events actively receiving RSVPs, passes, and gate arrivals"}
              </p>
            </div>
            <Link
              href="/events"
              className="text-xs text-[#BC9368] hover:text-[#D5B490] font-medium flex items-center gap-1"
            >
              <span>{locale === "ar" ? "عرض كافة المناسبات" : "View All"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-40 bg-[#252322] rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : publishedEvents.length === 0 ? (
            <Card className="py-10 bg-[#252322] border-[#5A5759]/30 text-center">
              <EmptyState
                icon={<FolderOpen className="w-10 h-10 text-[#ABA49D]" />}
                title={locale === "ar" ? "لا توجد مناسبات منشورة حالياً" : "No Published Events"}
                description={
                  locale === "ar"
                    ? "انشر مناسبتك الأولى من المسودات أدناه أو أنشئ مناسبة جديدة."
                    : "Publish an event from your drafts or start a new one."
                }
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publishedEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-2xl bg-[#252322] border border-[#BC9368]/40 hover:border-[#BC9368] p-5 flex flex-col justify-between transition-all group shadow-sm hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <StatusBadge status="PUBLISHED" locale={locale} />
                      <span className="text-[11px] text-[#ABA49D]">
                        {formatEventDate(evt, true)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#FFFFFF] mb-1 font-arabic group-hover:text-[#D5B490] transition-colors">
                        {evt.name || evt.title}
                      </h3>
                      <p className="text-xs text-[#D4D0CD]/80 line-clamp-2">
                        {evt.description || (locale === "ar" ? "مناسبة استثنائية مصممة عبر إنفايليكس" : "Luxury event by INVAILIX")}
                      </p>
                    </div>

                    {evt.venueName && (
                      <p className="inline-flex items-center gap-1 text-[11px] text-[#ABA49D] line-clamp-1">
                        <MapPin className="w-3 h-3 text-[#BC9368] shrink-0" />
                        <span>{evt.venueName}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-3 mt-4 border-t border-[#1B1B1B] flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-[#D4D0CD]">
                      <Users className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{evt._count?.guests || 0} {locale === "ar" ? "مدعو" : "guests"}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/events/${evt.id}/gate`}
                        className="p-1.5 rounded-lg bg-[#1B1B1B] text-[#D4D0CD] hover:text-[#BC9368] transition-colors"
                        title={locale === "ar" ? "بوابة التحضير" : "Gate Terminal"}
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/events/${evt.id}`}
                        className="text-xs font-semibold text-[#BC9368] hover:text-[#D5B490] flex items-center gap-1"
                      >
                        <span>{locale === "ar" ? "إدارة" : "Manage"}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 2: Draft Events Needing Attention */}
        {draftEvents.length > 0 && (
          <div className="space-y-4 text-start">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#FFFFFF] font-arabic flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-400" />
                  <span>{locale === "ar" ? "مسودات بانتظار الإكمال والنشر" : "Drafts Needing Attention"}</span>
                </h2>
                <p className="text-xs text-[#D4D0CD] mt-0.5">
                  {locale === "ar"
                    ? "أكمل إعداد بيانات المناسبة والجدول والهوية لتتمكن من النشر"
                    : "Complete event details, schedule, or identity before publishing"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {draftEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-amber-500/50 p-5 flex flex-col justify-between transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <StatusBadge status="DRAFT" locale={locale} />
                      <span className="text-[11px] text-[#ABA49D]">
                        {formatEventDate(evt)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#FFFFFF] mb-1 font-arabic">
                        {evt.name || evt.title}
                      </h3>
                      <p className="text-xs text-[#D4D0CD]/70 line-clamp-2">
                        {evt.description || (locale === "ar" ? "مسودة غير منشورة بعد" : "Draft event")}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 mt-4 border-t border-[#1B1B1B] flex items-center justify-between">
                    <Link
                      href={`/events/new?id=${evt.id}`}
                      className="text-xs font-medium text-[#D4D0CD] hover:text-[#FFFFFF]"
                    >
                      {locale === "ar" ? "تعديل في المعالج" : "Edit in Wizard"}
                    </Link>

                    <Link
                      href={`/events/${evt.id}`}
                      className="text-xs font-bold text-[#BC9368] hover:text-[#D5B490] flex items-center gap-1"
                    >
                      <span>{locale === "ar" ? "إكمال النشر" : "Complete & Publish"}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Hospitality & Security Guarantee */}
        <div className="p-5 rounded-2xl bg-[#252322] border border-[#5A5759]/30 text-start flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#34C759]/40 flex items-center justify-center text-[#34C759] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#FFFFFF] font-arabic">
                {locale === "ar" ? "خصوصية الضيوف وأمان الدعوات" : "Guest Privacy & Invitation Protection"}
              </h4>
              <p className="text-xs text-[#D4D0CD] mt-0.5">
                {locale === "ar"
                  ? "روابط خاصة مشفّرة لكل مدعو، حماية تامة لبيانات الضيوف، وتذاكر دخول غير قابلة للتكرار."
                  : "Private encrypted guest links, protected VIP guest lists, and single-use verified gate passes."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="neutral">{locale === "ar" ? "متصل وآمن" : "Live & Protected"}</Badge>
            <Badge variant="gold">{locale === "ar" ? "تشفير كامل" : "Encrypted"}</Badge>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#0C0A0A]/95 backdrop-blur-md border-t border-[#BC9368]/30 px-6 py-2.5 flex items-center justify-between shadow-[0_-4px_20px_rgba(0,0,0,0.8)]">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-[#BC9368]">
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-bold">{locale === "ar" ? "الرئيسية" : "Home"}</span>
        </Link>
        <Link href="/events" className="flex flex-col items-center gap-1 text-[#D4D0CD] hover:text-[#BC9368]">
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] font-medium">{locale === "ar" ? "المناسبات" : "Events"}</span>
        </Link>
        <Link href="/events/new" className="flex flex-col items-center gap-1 text-[#D4D0CD] hover:text-[#BC9368]">
          <Mail className="w-5 h-5" />
          <span className="text-[10px] font-medium">{locale === "ar" ? "دعواتي" : "Invites"}</span>
        </Link>
        <Link href="/pricing" className="flex flex-col items-center gap-1 text-[#D4D0CD] hover:text-[#BC9368]">
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-medium">{locale === "ar" ? "الباقات" : "Plans"}</span>
        </Link>
      </nav>
    </div>
  );
}
