"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button, Card, EmptyState, Badge } from "@sharrifna/ui";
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
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [user, setUser] = useState<any>(null);
  const [organization, setOrganization] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
        }
      } catch (err) {
        console.error("Dashboard load failed", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboard();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col pb-20 md:pb-8">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Mobile-First Header & Greeting matching Visual Reference (Top-Center) */}
        <div className="rounded-2xl bg-gradient-to-r from-[#252322] via-[#2F2C2B] to-[#252322] border border-[#BC9368]/30 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-[0_4px_25px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center p-2 shadow-inner">
              <BrandLogo variant="icon" width={32} height={42} />
            </div>
            <div className="text-start">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] font-arabic">
                  {locale === "ar" ? "أهلاً بك في شَرِّفنا" : "Welcome to SHARRIFNA"}
                </h1>
                <Badge variant="gold">
                  {organization?.name || (locale === "ar" ? "المساحة الفاخرة" : "VIP Workspace")}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-[#D4D0CD]">
                {user
                  ? locale === "ar"
                    ? `مرحباً ${user.fullName}، أدر مناسباتك، دعواتك، وضيوفك بكل سهولة.`
                    : `Welcome back, ${user.fullName}. Manage your luxury occasions and guest attendance.`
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

        {/* Quick Action Cards Grid (Exact 5 Actions from Reference Mockup) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#D5B490] uppercase tracking-wider">
              {locale === "ar" ? "الإجراءات السريعة" : "Quick Actions"}
            </h2>
            <span className="text-xs text-[#D4D0CD]/60 font-mono">5 CORE PLATFORM TOOLS</span>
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
              href={events.length > 0 ? `/events/${events[0].id}/guests` : "/events/new"}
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
              href={events.length > 0 ? `/events/${events[0].id}/tickets` : "/events/new"}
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
              href={events.length > 0 ? `/events/${events[0].id}/reports` : "/events/new"}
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

        {/* Telemetry Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="text-start bg-[#252322] border-[#5A5759]/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[#D4D0CD] font-medium">
                {locale === "ar" ? "المناسبات المسجلة" : "Total Events"}
              </span>
              <Calendar className="w-4 h-4 text-[#BC9368]" />
            </div>
            <div className="text-2xl font-bold text-[#FFFFFF]">{events.length}</div>
            <span className="text-[11px] text-[#5A5759] mt-1 block">
              {locale === "ar" ? "محدثة تلقائياً" : "Live PostgreSQL sync"}
            </span>
          </Card>

          <Card className="text-start bg-[#252322] border-[#5A5759]/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[#D4D0CD] font-medium">
                {locale === "ar" ? "المناسبات المنشورة" : "Published Events"}
              </span>
              <Sparkles className="w-4 h-4 text-[#BC9368]" />
            </div>
            <div className="text-2xl font-bold text-[#FFFFFF]">
              {events.filter((e) => e.status === "PUBLISHED").length}
            </div>
            <span className="text-[11px] text-[#5A5759] mt-1 block">
              {locale === "ar" ? "جاهزة لاستقبال الضيوف" : "Ready for attendees"}
            </span>
          </Card>

          <Card className="text-start bg-[#252322] border-[#5A5759]/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[#D4D0CD] font-medium">
                {locale === "ar" ? "تأكيدات الحضور النشطة" : "Active RSVPs"}
              </span>
              <Users className="w-4 h-4 text-[#BC9368]" />
            </div>
            <div className="text-2xl font-bold text-[#FFFFFF]">
              {events.reduce((acc, curr) => acc + (curr._count?.guests || 0), 0)}
            </div>
            <span className="text-[11px] text-[#5A5759] mt-1 block">
              {locale === "ar" ? "إجمالي الضيوف والمدعوين" : "Total registered guests"}
            </span>
          </Card>

          <Card className="text-start bg-[#252322] border-[#5A5759]/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[#D4D0CD] font-medium">
                {locale === "ar" ? "معدل حضور البوابات" : "Live Gate Check-in Rate"}
              </span>
              <TrendingUp className="w-4 h-4 text-[#BC9368]" />
            </div>
            <div className="text-2xl font-bold text-[#FFFFFF]">
              {events.length > 0 ? "—" : "0%"}
            </div>
            <span className="text-[11px] text-[#5A5759] mt-1 block">
              {locale === "ar" ? "يبدأ الاحتساب الفعلي مع بدء مسح البوابات" : "Calculated upon gate scanner check-in"}
            </span>
          </Card>
        </div>

        {/* Events Table / Directory */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#FFFFFF] font-arabic">
              {locale === "ar" ? "المناسبات والفعاليات" : "Recent Events"}
            </h2>
            <Link
              href="/events"
              className="text-xs text-[#BC9368] hover:text-[#D5B490] font-medium flex items-center gap-1"
            >
              <span>{locale === "ar" ? "عرض كافة المناسبات" : "View All"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-[#252322] rounded-xl animate-pulse" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <Card className="py-12 bg-[#252322] border-[#5A5759]/30">
              <EmptyState
                icon={<FolderOpen className="w-10 h-10 text-[#5A5759]" />}
                title={locale === "ar" ? "لا توجد مناسبات حالياً" : "No Events Found"}
                description={
                  locale === "ar"
                    ? "ابدأ بتصميم مناسبتك الأولى بالذكاء الاصطناعي وحدد نوعها وضيوفها."
                    : "Create your first luxury event with our AI-native studio."
                }
                action={
                  <Link href="/events/new">
                    <Button size="sm" className="bg-[#BC9368] text-[#0C0A0A] font-bold">
                      <Plus className="w-4 h-4 me-1" />
                      {locale === "ar" ? "إنشاء أول مناسبة" : "Create First Event"}
                    </Button>
                  </Link>
                }
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 hover:border-[#BC9368]/60 p-5 flex flex-col justify-between transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant={evt.status === "PUBLISHED" ? "success" : "neutral"}>
                        {evt.status}
                      </Badge>
                      <span className="text-[11px] text-[#5A5759]">
                        {new Date(evt.startDate).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US")}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#FFFFFF] mb-1 font-arabic group-hover:text-[#D5B490] transition-colors">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-[#D4D0CD]/80 line-clamp-2 mb-4">
                      {evt.description || (locale === "ar" ? "مناسبة استثنائية مصممة عبر شَرِّفنا" : "Luxury event")}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#1B1B1B] flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-[#D4D0CD]">
                      <Users className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{evt._count?.guests || 0} {locale === "ar" ? "مدعو" : "guests"}</span>
                    </div>

                    <Link
                      href={`/events/${evt.id}/overview`}
                      className="text-xs font-semibold text-[#BC9368] hover:text-[#D5B490] flex items-center gap-1"
                    >
                      <span>{locale === "ar" ? "إدارة" : "Manage"}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (Matching Reference Mockup Top-Center) */}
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
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-[#D4D0CD] hover:text-[#BC9368]">
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-medium">{locale === "ar" ? "المزيد" : "More"}</span>
        </Link>
      </nav>
    </div>
  );
}
