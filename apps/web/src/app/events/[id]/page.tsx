"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { GuestManager } from "@/components/GuestManager";
import { TicketCommerceManager } from "@/components/TicketCommerceManager";
import { GateScanner } from "@/components/GateScanner";
import { InvitationStudio } from "@/components/InvitationStudio";
import { CommunicationsManager } from "@/components/CommunicationsManager";
import { Button, Card, Badge, CardHeader, CardTitle, CardDescription, CardContent } from "@sharrifna/ui";
import {
  Calendar,
  Clock,
  MapPin,
  Shield,
  Edit3,
  Users,
  Ticket,
  QrCode,
  FileText,
  Settings,
  Sparkles,
  Mail,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

export default function EventWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [event, setEvent] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadEvent() {
      try {
        const res = await fetch(`/api/v1/events/${id}`);
        if (!res.ok) {
          router.push("/dashboard");
          return;
        }
        const json = await res.json();
        setEvent(json.data);
      } catch (err) {
        console.error("Failed to load event", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadEvent();
  }, [id, router]);

  if (isLoading || !event) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center">
        <div className="text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
          <p className="text-xs text-[#D4D0CD]">
            {locale === "ar" ? "جارٍ تحميل مساحة عمل المناسبة..." : "Loading Event Workspace..."}
          </p>
        </div>
      </div>
    );
  }

  // Workspace Navigation Tabs
  const workspaceTabs = [
    { id: "overview", labelAr: "نظرة عامة", labelEn: "Overview", icon: Calendar, active: true },
    { id: "brand", labelAr: "الهوية والتصميم", labelEn: "Brand", icon: Sparkles, active: true },
    { id: "schedule", labelAr: "البرنامج والجدول", labelEn: "Schedule", icon: Clock, active: true },
    { id: "guests", labelAr: "إدارة الضيوف وRSVP", labelEn: "Guests & RSVP", icon: Users, active: true },
    { id: "communications", labelAr: "الرسائل والحملات", labelEn: "Communications", icon: Mail, active: true },
    { id: "tickets", labelAr: "التذاكر والتسجيل", labelEn: "Tickets & Orders", icon: Ticket, active: true },
    { id: "checkin", labelAr: "بوابات التحضير والمسح", labelEn: "Gate Check-in", icon: QrCode, active: true },
    { id: "invitation", labelAr: "استوديو الدعوة التفاعلية", labelEn: "Invitation Studio", icon: Sparkles, active: true },
    { id: "reports", labelAr: "التقارير", labelEn: "Reports", icon: FileText, active: false, badge: "Phase 8" },
    { id: "settings", labelAr: "الإعدادات", labelEn: "Settings", icon: Settings, active: true },
  ];

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Workspace Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#5A5759]/30 pb-6">
          <div className="text-start">
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant={event.status === "PUBLISHED" ? "success" : "neutral"}>
                {event.status === "PUBLISHED"
                  ? locale === "ar"
                    ? "منشورة رسمياً"
                    : "Published"
                  : locale === "ar"
                  ? "مسودة غير منشورة"
                  : "Draft"}
              </Badge>
              <span className="text-xs text-[#BC9368] font-mono">{event.accessModel}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF]">{event.name}</h1>
            <p className="text-xs text-[#D4D0CD] mt-1">{event.shortDescription || event.slug}</p>
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/events/new?id=${event.id}`}>
              <Button variant="outline" size="sm">
                <Edit3 className="w-3.5 h-3.5 me-1.5" />
                {locale === "ar" ? "تعديل في المعالج" : "Edit in Wizard"}
              </Button>
            </Link>
          </div>
        </div>

        {/* Workspace Navigation Bar */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[#5A5759]/30 pb-2">
          {workspaceTabs.map((tab) => {
            const Icon = tab.icon;
            const isCurrent = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => tab.active && setActiveTab(tab.id)}
                disabled={!tab.active}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                  isCurrent
                    ? "bg-[#252322] border border-[#BC9368] text-[#FFFFFF]"
                    : tab.active
                    ? "text-[#D4D0CD] hover:bg-[#252322]/50 hover:text-[#FFFFFF] cursor-pointer"
                    : "text-[#5A5759] opacity-50 cursor-not-allowed"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{locale === "ar" ? tab.labelAr : tab.labelEn}</span>
                {tab.badge && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#1B1B1B] text-[#77583B]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-start">
            <Card className="md:col-span-2 space-y-4">
              <CardHeader>
                <CardTitle>{locale === "ar" ? "بيانات المناسبة والجدول" : "Event Information"}</CardTitle>
                <CardDescription>
                  {locale === "ar" ? "المعلومات المحفوظة في قاعدة بيانات PostgreSQL" : "Persisted Event Core records"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                    <span className="text-[#5A5759] block mb-1">{locale === "ar" ? "التاريخ والوقت" : "Start Date"}</span>
                    <span className="text-sm font-semibold text-[#FFFFFF]">
                      {event.startDateTime ? new Date(event.startDateTime).toLocaleString() : "لم يحدد"}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                    <span className="text-[#5A5759] block mb-1">{locale === "ar" ? "المكان والقاعة" : "Venue"}</span>
                    <span className="text-sm font-semibold text-[#FFFFFF]">{event.venueName || "لم يحدد"}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[#5A5759] block mb-1">{locale === "ar" ? "العنوان بالتفصيل" : "Address"}</span>
                  <p className="text-[#D4D0CD]">{event.address || "لا يوجد عنوان محدد"}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[#5A5759] block mb-1">{locale === "ar" ? "تعليمات الحضور" : "Instructions"}</span>
                  <p className="text-[#D4D0CD]">{event.instructions || "لا توجد تعليمات خاصة"}</p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">{locale === "ar" ? "الهوية البصرية" : "Brand Palette"}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#D4D0CD]">{locale === "ar" ? "اللون الأساسي" : "Primary Color"}</span>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: event.brand?.primaryColor || "#BC9368" }}
                      />
                      <span className="font-mono text-[#BC9368]">{event.brand?.primaryColor || "#BC9368"}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#D4D0CD]">{locale === "ar" ? "الخط المعتمد" : "Font"}</span>
                    <span className="text-[#FFFFFF]">{event.brand?.fontPreference || "IBM Plex Sans Arabic"}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">{locale === "ar" ? "محطات البرنامج" : "Schedule Milestones"}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {event.schedules?.length > 0 ? (
                    event.schedules.map((s: any, idx: number) => (
                      <div key={s.id || idx} className="p-2.5 rounded-lg bg-[#1B1B1B] border border-[#5A5759]/20 flex justify-between">
                        <span className="text-[#FFFFFF] font-medium">{s.title}</span>
                        <span className="text-[#BC9368]">{s.time}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[#5A5759]">{locale === "ar" ? "لا توجد فقرات مضافة" : "No milestones"}</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Tab 2: Brand */}
        {activeTab === "invitation" && (
            <InvitationStudio eventId={event.id} event={event} />
          )}

          {activeTab === "brand" && (
            <InvitationStudio eventId={event.id} event={event} />
          )}

        {/* Tab 3: Schedule */}
        {activeTab === "schedule" && (
          <Card className="text-start">
            <CardHeader>
              <CardTitle>{locale === "ar" ? "الجدول الزمني المعتمد" : "Full Event Schedule"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {event.schedules?.map((s: any, idx: number) => (
                <div key={s.id || idx} className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#252322] border border-[#BC9368]/30 flex items-center justify-center text-xs font-bold text-[#BC9368]">
                    {idx + 1}
                  </div>
                  <div>
                    <span className="text-xs font-mono text-[#BC9368]">{s.time}</span>
                    <h4 className="text-sm font-semibold text-[#FFFFFF] mt-0.5">{s.title}</h4>
                    {s.description && <p className="text-xs text-[#D4D0CD] mt-1">{s.description}</p>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Tab 4: Guests & RSVP (Phase 3) */}
        {activeTab === "guests" && (
          <GuestManager eventId={event.id} eventSlug={event.slug} />
        )}

        {/* Tab 4.5: Communications & Omnichannel Messaging (Phase 7) */}
        {activeTab === "communications" && (
          <CommunicationsManager eventId={event.id} eventTitle={event.name} />
        )}

        {/* Tab 5: Tickets & Registration Commerce (Phase 4) */}
        {activeTab === "tickets" && (
          <TicketCommerceManager eventId={event.id} />
        )}

        {/* Tab 6: Gate Check-in & Attendance (Phase 5) */}
        {activeTab === "checkin" && (
          <GateScanner eventId={event.id} />
        )}

        {/* Tab 7: Invitation Studio (Phase 6) */}
        {activeTab === "invitation" && (
          <InvitationStudio eventId={event.id} event={event} />
        )}

        {/* Tab 8: Settings */}
        {activeTab === "settings" && (
          <Card className="text-start">
            <CardHeader>
              <CardTitle>{locale === "ar" ? "إعدادات المناسبة وحالة النشر" : "Event Settings"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-[#FFFFFF] block">{locale === "ar" ? "حالة المناسبة" : "Event Status"}</span>
                  <span className="text-[#D4D0CD]">{event.status}</span>
                </div>
                <Badge variant={event.status === "PUBLISHED" ? "success" : "neutral"}>
                  {event.status}
                </Badge>
              </div>

              <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <span className="text-sm font-semibold text-[#FFFFFF] block mb-1">
                  {locale === "ar" ? "الرابط المخصص (Slug)" : "Unique Event Slug"}
                </span>
                <span className="font-mono text-[#BC9368]">{event.slug}</span>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
