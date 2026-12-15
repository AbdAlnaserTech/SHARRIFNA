"use client";

import React, { useEffect, useState, use, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { TopToast } from "@/components/ui/TopToast";
import { GuestManager } from "@/components/GuestManager";
import { TicketCommerceManager } from "@/components/TicketCommerceManager";
import { GateScanner } from "@/components/GateScanner";
import { InvitationStudio } from "@/components/InvitationStudio";
import { CommunicationsManager } from "@/components/CommunicationsManager";
import { EventReportsManager } from "@/components/EventReportsManager";
import { EventCommandCenter } from "@/components/EventCommandCenter";
import { RunOfShowManager } from "@/components/RunOfShowManager";
import { EventTasksManager } from "@/components/EventTasksManager";
import { EventBudgetManager } from "@/components/EventBudgetManager";
import { EventVendorsManager } from "@/components/EventVendorsManager";
import { EventSeatingManager } from "@/components/EventSeatingManager";
import { EventIntelligenceHub } from "@/components/EventIntelligenceHub";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  StatCard,
  StatusBadge,
  ConfirmationDialog,
  Alert,
} from "@sharrifna/ui";
import {
  Calendar,
  Clock,
  Shield,
  ShieldAlert,
  Edit3,
  Users,
  Ticket,
  QrCode,
  Settings,
  Sparkles,
  Mail,
  BarChart3,
  ExternalLink,
  AlertTriangle,
  ClipboardList,
  Wallet,
  Briefcase,
  LayoutGrid,
  SlidersHorizontal,
  Film,
  Loader2,
} from "lucide-react";
import {
  getSectorProfileByEventType,
  getModulesForEventType,
  WorkspaceModuleId,
} from "@sharrifna/shared";

function EventWorkspaceInner({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useDirection();

  const [event, setEvent] = useState<any>(null);
  const initialTab = searchParams.get("tab") || "overview";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showAllModules, setShowAllModules] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeRole, setActiveRole] = useState<"OWNER" | "ORGANIZER" | "STAFF" | null>(null);
  const isGateStaffOnly = activeRole === "STAFF";

  useEffect(() => {
    let mounted = true;
    fetch("/api/v1/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!mounted || !json?.success) return;
        const orgRole = json.data?.organization?.role as "OWNER" | "ORGANIZER" | "STAFF" | undefined;
        if (orgRole) {
          setActiveRole(orgRole);
          if (orgRole === "STAFF") {
            const requestedTab = searchParams.get("tab");
            if (!requestedTab || (requestedTab !== "overview" && requestedTab !== "checkin")) {
              setActiveTab("checkin");
            }
          }
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [searchParams]);

  // Danger dialog & unified toast states
  const [showUnpublishDialog, setShowUnpublishDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Synchronize state when URL tab changes
  useEffect(() => {
    const tabFromUrl = searchParams.get("tab");
    if (tabFromUrl && tabFromUrl !== activeTab) {
      if (tabFromUrl === "gate" || tabFromUrl === "check-in") {
        setActiveTab("checkin");
      } else {
        setActiveTab(tabFromUrl);
      }
    }
  }, [searchParams]);

  const loadEvent = async () => {
    try {
      const res = await fetch(`/api/v1/events/${id}`);
      if (!res.ok) {
        router.push("/dashboard");
        return;
      }
      const json = await res.json();
      setEvent(json.data);
    } catch (err) {
      console.error("Failed to load event workspace", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  const handleTabSelect = (tabId: string) => {
    setActiveTab(tabId);
    router.replace(`/events/${id}?tab=${tabId}`, { scroll: false });
  };

  const handleUnpublishEvent = async () => {
    setIsActionLoading(true);
    try {
      const res = await fetch(`/api/v1/events/${id}/unpublish`, { method: "POST" });
      if (res.ok) {
        setShowUnpublishDialog(false);
        setToast({
          message: locale === "ar" ? "تم إيقاف النشر مؤقتاً وإعادة المناسبة للمسودة." : "Event moved back to draft mode.",
          type: "success",
        });
        loadEvent();
      } else {
        setToast({
          message: locale === "ar" ? "تعذر إلغاء النشر، يرجى المحاولة مرة أخرى." : "Could not unpublish event.",
          type: "error",
        });
      }
    } catch {
      setToast({
        message: locale === "ar" ? "خطأ في الاتصال بالخادم." : "Network error.",
        type: "error",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleArchiveEvent = async () => {
    setIsActionLoading(true);
    try {
      const res = await fetch(`/api/v1/events/${id}/archive`, { method: "POST" });
      if (res.ok) {
        setShowArchiveDialog(false);
        setToast({
          message: locale === "ar" ? "تم نقل المناسبة إلى الأرشيف بنجاح." : "Event archived successfully.",
          type: "success",
        });
        router.push("/events");
      } else {
        setToast({
          message: locale === "ar" ? "تعذر أرشفة المناسبة الآن." : "Failed to archive event.",
          type: "error",
        });
      }
    } catch {
      setToast({
        message: locale === "ar" ? "خطأ في الاتصال بالخادم." : "Network error.",
        type: "error",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  if (isLoading || !event) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
          <p className="text-xs text-[#D4D0CD]">
            {locale === "ar" ? "جارٍ تحميل مساحة عمل المناسبة..." : "Loading Event Workspace..."}
          </p>
        </div>
      </div>
    );
  }

  // Sector Profile & Dynamic Module Adaptation
  const sectorProfile = getSectorProfileByEventType(event.eventType);
  const moduleConfig = getModulesForEventType(event.eventType);

  // Canonical Workspace Navigation Tabs (Phase 13 IA + Phase C Operations)
  const allWorkspaceTabs = [
    { id: "overview", labelAr: "نظرة عامة", labelEn: "Overview", icon: Calendar, active: true },
    { id: "intelligence", labelAr: "العمليات والجاهزية", labelEn: "Intelligence & Ops", icon: ShieldAlert, active: true },
    { id: "guests", labelAr: "إدارة الضيوف وRSVP", labelEn: "Guests & RSVP", icon: Users, active: true },
    { id: "invitation", labelAr: "استوديو الدعوة", labelEn: "Invitations", icon: Sparkles, active: true },
    { id: "video_reel", labelAr: "استوديو فيديو الدعوة", labelEn: "Video Reel Studio", icon: Film, active: true },
    { id: "tickets", labelAr: "التسجيل والتذاكر", labelEn: "Tickets & Orders", icon: Ticket, active: true },
    { id: "schedule", labelAr: "الجدول التشغيلي (Run of Show)", labelEn: "Run of Show", icon: Clock, active: true },
    { id: "tasks", labelAr: "المهام والجدول", labelEn: "Tasks & Milestones", icon: ClipboardList, active: true },
    { id: "budget", labelAr: "الميزانية والمصروفات", labelEn: "Budget & Ledger", icon: Wallet, active: true },
    { id: "vendors", labelAr: "الموردين والخدمات", labelEn: "Vendors", icon: Briefcase, active: true },
    { id: "seating", labelAr: "توزيع الطاولات", labelEn: "Seating Plan", icon: LayoutGrid, active: true },
    { id: "communications", labelAr: "الحملات والرسائل", labelEn: "Messaging", icon: Mail, active: true },
    { id: "checkin", labelAr: "بوابات التحضير", labelEn: "Gate Check-in", icon: QrCode, active: true },
    { id: "reports", labelAr: "التقارير والتحليلات", labelEn: "Reports", icon: BarChart3, active: true },
    { id: "settings", labelAr: "الإعدادات", labelEn: "Settings", icon: Settings, active: true },
  ];

  // Dynamic filter: Show sector primary modules by default, or all if toggled or currently active
  const workspaceTabs = allWorkspaceTabs.filter((tab) => {
    if (isGateStaffOnly) {
      return tab.id === "overview" || tab.id === "checkin";
    }
    return (
      showAllModules ||
      moduleConfig.activeModules.includes(tab.id as WorkspaceModuleId) ||
      (tab.id === "video_reel" && moduleConfig.activeModules.includes("invitation")) ||
      activeTab === tab.id
    );
  });

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col">
      <Navigation />
      <TopToast
        message={toast?.message || null}
        type={toast?.type || "info"}
        onDismiss={() => setToast(null)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-8 space-y-6">
        {/* Workspace Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#5A5759]/30 pb-6">
          <div className="text-start">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <StatusBadge status={event.status} locale={locale} />
              <span className="text-xs text-[#BC9368] bg-[#252322] px-2.5 py-0.5 rounded-full border border-[#BC9368]/30 font-semibold">
                {event.accessModel === "PRIVATE_INVITATION"
                  ? locale === "ar"
                    ? "دعوات خاصة"
                    : "Private Invites"
                  : event.accessModel === "PAID_TICKETS"
                  ? locale === "ar"
                    ? "تذاكر مدفوعة"
                    : "Ticketed"
                  : event.accessModel === "FREE_REGISTRATION"
                  ? locale === "ar"
                    ? "تسجيل مجاني"
                    : "Free Registration"
                  : locale === "ar"
                  ? "متعدد الخيارات"
                  : "Mixed Access"}
              </span>
              <span data-testid="sector-badge" className="text-xs text-[#D4D0CD] font-medium bg-[#BC9368]/15 px-2.5 py-0.5 rounded-full border border-[#BC9368]/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#BC9368]" />
                <span>{locale === "ar" ? sectorProfile.nameAr : sectorProfile.nameEn}</span>
              </span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {(event.brand?.logoUrl || event.brand?.logo) && (
                <img
                  data-testid="workspace-brand-logo"
                  src={event.brand.logoUrl || event.brand.logo}
                  alt={event.name}
                  className="w-11 h-11 rounded-xl object-cover border shadow-md shrink-0 bg-[#252322]"
                  style={{ borderColor: event.brand?.primaryColor || "#BC9368" }}
                />
              )}
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] font-arabic">{event.name}</h1>
                <p className="text-xs text-[#D4D0CD] mt-1">{event.shortDescription || event.slug}</p>
              </div>
            </div>
            {isGateStaffOnly && (
              <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#BC9368]/40 bg-[#BC9368]/10 px-3 py-1 text-[11px] font-semibold text-[#D5B490]">
                <Shield className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>
                  {locale === "ar"
                    ? "صلاحية مشرف بوابة (STAFF) — مخصص لاستقبال الضيوف والتحقق عند البوابات فقط"
                    : "Gate Staff Role (STAFF) — Scoped to Overview & Gate Check-In"}
                </span>
              </div>
            )}
          </div>

          <div
            className={
              isGateStaffOnly
                ? "flex items-center gap-2 flex-wrap [&>a[href*='/events/new']]:hidden"
                : "flex items-center gap-2 flex-wrap"
            }
          >
            {!isGateStaffOnly && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleTabSelect("video_reel")}
                data-testid="workspace-video-reel-shortcut"
                className={`text-xs ${
                  activeTab === "video_reel"
                    ? "border-[#BC9368] bg-[#BC9368]/15 text-[#FDE68A]"
                    : "border-[#BC9368]/50"
                }`}
              >
                <Film className="w-3.5 h-3.5 me-1.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "استوديو فيديو الدعوة" : "Video Reel Studio"}</span>
              </Button>
            )}

            {event.status === "PUBLISHED" && (
              <Link href={`/e/${event.slug}`} target="_blank">
                <Button variant="outline" size="sm" className="border-[#BC9368]/50 text-xs">
                  <ExternalLink className="w-3.5 h-3.5 me-1.5 text-[#BC9368]" />
                  <span>{locale === "ar" ? "الصفحة العامة" : "Public Page"}</span>
                </Button>
              </Link>
            )}

            <Link href={`/events/${id}/gate`}>
              <Button variant="secondary" size="sm" className="text-xs">
                <QrCode className="w-3.5 h-3.5 me-1.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "بوابة التحضير" : "Gate Terminal"}</span>
              </Button>
            </Link>

            <Link href={`/events/new?id=${event.id}`}>
              <Button variant="outline" size="sm" className="text-xs">
                <Edit3 className="w-3.5 h-3.5 me-1.5" />
                <span>{locale === "ar" ? "تعديل في المعالج" : "Edit in Wizard"}</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[#5A5759]/30 pb-2 scrollbar-none">
          {workspaceTabs.map((tab) => {
            const Icon = tab.icon;
            const isCurrent = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => tab.active && handleTabSelect(tab.id)}
                disabled={!tab.active}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all shrink-0 ${
                  isCurrent
                    ? "bg-[#252322] border border-[#BC9368] text-[#FFFFFF] shadow-sm"
                    : tab.active
                    ? "text-[#D4D0CD] hover:bg-[#252322]/50 hover:text-[#FFFFFF] cursor-pointer"
                    : "text-[#ABA49D] opacity-65 cursor-not-allowed"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{locale === "ar" ? tab.labelAr : tab.labelEn}</span>
              </button>
            );
          })}

          {/* Toggle All Tools Button */}
          <button
            type="button"
            onClick={() => setShowAllModules(!showAllModules)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-[#5A5759]/30 bg-[#252322] text-[#BC9368] hover:border-[#BC9368]/50 hover:bg-[#2F2C2B] shrink-0 cursor-pointer transition-all"
            title={locale === "ar" ? "تخصيص الأدوات المعروضة" : "Customize Visible Tools"}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>
              {showAllModules
                ? (locale === "ar" ? "عرض أدوات القطاع فقط" : "Sector View")
                : (locale === "ar" ? `كافة الأدوات (${moduleConfig.optionalModules.length}+)` : `All Tools (${moduleConfig.optionalModules.length}+)`)}
            </span>
          </button>
        </div>

        {/* Tab 1: Overview (Event Command Center) */}
        {activeTab === "overview" && (
          <EventCommandCenter
            eventId={id}
            onNavigateTab={(tabId) => setActiveTab(tabId)}
            onEventUpdated={loadEvent}
          />
        )}

        {/* Tab Intelligence: Product Intelligence & Operations */}
        {activeTab === "intelligence" && (
          <EventIntelligenceHub
            eventId={event.id}
            onNavigateTab={(tabId) => setActiveTab(tabId)}
          />
        )}

        {/* Tab 2: Guests & RSVP */}
        {activeTab === "guests" && (
          <GuestManager eventId={event.id} eventSlug={event.slug} />
        )}

        {/* Tab 3 & 3B: Invitation Studio & Integrated Video Reel Studio */}
        {(activeTab === "invitation" || activeTab === "video_reel") && (
          <InvitationStudio
            eventId={event.id}
            event={event}
            initialTab={activeTab === "video_reel" ? "video_reel" : undefined}
            onNotify={(message, type = "info") => setToast({ message, type })}
          />
        )}

        {/* Tab 4: Tickets & Commerce */}
        {activeTab === "tickets" && (
          <TicketCommerceManager eventId={event.id} />
        )}

        {/* Tab 5: Communications & Messaging */}
        {activeTab === "communications" && (
          <CommunicationsManager eventId={event.id} eventTitle={event.name} />
        )}

        {/* Tab 6: Gate Check-in & Scanner */}
        {activeTab === "checkin" && (
          <GateScanner eventId={event.id} />
        )}

        {/* Tab 7: Reports & Analytics */}
        {activeTab === "reports" && (
          <EventReportsManager eventId={event.id} eventTitle={event.name} />
        )}

        {/* Tab 8: Schedule / Run of Show */}
        {activeTab === "schedule" && (
          <RunOfShowManager eventId={event.id} />
        )}

        {/* Tab 9: Tasks & Milestones */}
        {activeTab === "tasks" && (
          <EventTasksManager eventId={event.id} />
        )}

        {/* Tab 10: Budget & Expense Ledger */}
        {activeTab === "budget" && (
          <EventBudgetManager eventId={event.id} />
        )}

        {/* Tab 11: Vendors & Directory */}
        {activeTab === "vendors" && (
          <EventVendorsManager eventId={event.id} />
        )}

        {/* Tab 12: Seating & Table Arrangement */}
        {activeTab === "seating" && (
          <EventSeatingManager eventId={event.id} />
        )}

        {/* Tab 13: Settings & Danger Zone */}
        {activeTab === "settings" && (
          <div className="space-y-6 text-start">
            <Card>
              <CardHeader>
                <CardTitle>{locale === "ar" ? "إعدادات المناسبة وحالة النشر" : "Event Configuration"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-semibold text-[#FFFFFF] block">{locale === "ar" ? "حالة المناسبة" : "Event Status"}</span>
                    <span className="text-[#D4D0CD]">{event.status}</span>
                  </div>
                  <StatusBadge status={event.status} locale={locale} />
                </div>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-sm font-semibold text-[#FFFFFF] block mb-1">
                    {locale === "ar" ? "الرابط المميز للمناسبة" : "Event Short Link"}
                  </span>
                  <span className="font-mono text-[#BC9368]">/e/{event.slug}</span>
                </div>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-sm font-semibold text-[#FFFFFF] block mb-1">
                    {locale === "ar" ? "نظام الدخول والتذاكر" : "Access Mode"}
                  </span>
                  <span className="text-[#FFFFFF] font-semibold">
                    {event.accessModel === "PRIVATE_INVITATION"
                      ? locale === "ar"
                        ? "دعوات خاصة بالروابط الشخصية"
                        : "Private Personalized Invitations"
                      : event.accessModel === "PAID_TICKETS"
                      ? locale === "ar"
                        ? "تذاكر مدفوعة ومقاعد محجوزة"
                        : "Paid Tickets & Reserved Seating"
                      : event.accessModel === "FREE_REGISTRATION"
                      ? locale === "ar"
                        ? "تسجيل عام مجاني"
                        : "Open Free Registration"
                      : locale === "ar"
                      ? "دعوات خاصة + تذاكر"
                      : "Invitations & Tickets"}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Security Verification Panel */}
            <Card className="border-[#34C759]/30">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#34C759]" />
                  <CardTitle className="text-sm">{locale === "ar" ? "حماية الضيوف وتنظيم البوابات" : "Guest Privacy & Gate Protection"}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-[#D4D0CD]">
                <p>• {locale === "ar" ? "لكل مدعو رابط شخصي خاص لا يمكن تخمينه." : "Every guest receives a private unguessable invitation link."}</p>
                <p>• {locale === "ar" ? "فحص فوري لتذاكر الدخول عند البوابات مع منع التكرار تلقائياً." : "Instant QR gate check-in with automatic duplicate scan prevention."}</p>
                <p>• {locale === "ar" ? "صلاحيات مستقلة لكل عضو في فريق تنظيم مناسبتك." : "Scoped workspace permissions for your organizing & gate teams."}</p>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-rose-500/40 bg-rose-950/10">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                  <CardTitle className="text-sm text-rose-300">{locale === "ar" ? "منطقة العمليات الحساسة" : "Danger Zone"}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {event.status === "PUBLISHED" && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#1B1B1B] border border-rose-500/30">
                    <div>
                      <span className="font-bold text-white block">{locale === "ar" ? "إلغاء النشر وإعادة للمسودة" : "Unpublish Event"}</span>
                      <span className="text-[11px] text-[#D4D0CD]">{locale === "ar" ? "سيتم إيقاف الروابط العامة مؤقتاً" : "Temporarily pause public registration links"}</span>
                    </div>
                    <Button variant="danger" size="sm" onClick={() => setShowUnpublishDialog(true)}>
                      {locale === "ar" ? "إلغاء النشر" : "Unpublish"}
                    </Button>
                  </div>
                )}

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#1B1B1B] border border-rose-500/30">
                  <div>
                    <span className="font-bold text-white block">{locale === "ar" ? "أرشفة المناسبة" : "Archive Event"}</span>
                    <span className="text-[11px] text-[#D4D0CD]">{locale === "ar" ? "نقل المناسبة إلى الأرشيف وإغلاق البوابات" : "Move event to archive and disable gate scanning"}</span>
                  </div>
                  <Button variant="danger" size="sm" onClick={() => setShowArchiveDialog(true)}>
                    {locale === "ar" ? "أرشفة" : "Archive"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        isOpen={showUnpublishDialog}
        onClose={() => setShowUnpublishDialog(false)}
        onConfirm={handleUnpublishEvent}
        title={locale === "ar" ? "تأكيد إلغاء نشر المناسبة" : "Confirm Unpublishing"}
        description={
          locale === "ar"
            ? "هل أنت متأكد من رغبتك في إلغاء النشر؟ ستتوقف الروابط العامة ولن يتمكن الضيوف الجدد من التسجيل حتى تعيد النشر."
            : "Are you sure you want to unpublish? Public links will be paused and new guests cannot register until re-published."
        }
        confirmLabel={locale === "ar" ? "نعم، إلغاء النشر" : "Yes, Unpublish"}
        cancelLabel={locale === "ar" ? "إلغاء" : "Cancel"}
        variant="warning"
        isLoading={isActionLoading}
      />

      <ConfirmationDialog
        isOpen={showArchiveDialog}
        onClose={() => setShowArchiveDialog(false)}
        onConfirm={handleArchiveEvent}
        title={locale === "ar" ? "تأكيد أرشفة المناسبة" : "Confirm Archiving"}
        description={
          locale === "ar"
            ? "هل أنت متأكد من أرشفة هذه المناسبة؟ ستغلق كافة البوابات وتنتقل المناسبة لسجل الأرشيف."
            : "Are you sure you want to archive this event? Gate scanning will be disabled and the event will be moved to the archive."
        }
        confirmLabel={locale === "ar" ? "نعم، أرشفة المناسبة" : "Yes, Archive"}
        cancelLabel={locale === "ar" ? "إلغاء" : "Cancel"}
        variant="danger"
        isLoading={isActionLoading}
      />
    </div>
  );
}

export default function EventWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
        </div>
      }
    >
      <EventWorkspaceInner id={id} />
    </Suspense>
  );
}
