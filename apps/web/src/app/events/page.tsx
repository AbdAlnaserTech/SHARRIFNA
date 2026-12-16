"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import {
  Button,
  Card,
  EmptyState,
  StatusBadge,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
  Pagination,
} from "@sharrifna/ui";
import {
  Calendar,
  Plus,
  Users,
  QrCode,
  FolderOpen,
  ArrowRight,
  ArrowLeft,
  Mail,
  Ticket,
  BarChart3,
  Search,
  ExternalLink,
  ChevronRight,
  Home,
  LayoutGrid,
  List,
  MapPin,
} from "lucide-react";

export default function EventsListPage() {
  const router = useRouter();
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [events, setEvents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadEvents() {
      try {
        const authRes = await fetch("/api/v1/auth/me");
        if (!authRes.ok) {
          router.push("/login");
          return;
        }

        const eventsRes = await fetch("/api/v1/events");
        if (eventsRes.ok) {
          const eventsData = await eventsRes.json();
          setEvents(eventsData.data || []);
        }
      } catch (err) {
        console.error("Failed to load events", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadEvents();
  }, [router]);

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      const matchesSearch =
        evt.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.slug?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.venueName?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === "ALL" || evt.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [events, searchQuery, filterStatus]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredEvents.length / pageSize) || 1;
  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEvents.slice(start, start + pageSize);
  }, [filteredEvents, currentPage, pageSize]);

  // Reset to page 1 on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterStatus]);

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col pb-20 md:pb-8">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-8 space-y-6">
        {/* Header with New Event CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#5A5759]/30 pb-6">
          <div className="text-start">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] font-arabic">
              {locale === "ar" ? "المناسبات والفعاليات" : "All Events & Gatherings"}
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D0CD] mt-1">
              {locale === "ar"
                ? "إدارة ومتابعة كافة مناسباتك الفاخرة، الدعوات التفاعلية، وتأكيدات الحضور."
                : "Manage all your luxury events, interactive invitations, and attendance confirmations."}
            </p>
          </div>

          <Link href="/events/new">
            <Button size="md" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold shadow-lg">
              <Plus className="w-4 h-4 me-1.5" />
              <span>{locale === "ar" ? "تصميم مناسبة جديدة" : "Create New Event"}</span>
            </Button>
          </Link>
        </div>

        {/* Filter, Search & View Mode Bar */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#ABA49D] absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === "ar" ? "ابحث باسم المناسبة، المكان، أو المعرف..." : "Search events by name, venue..."}
              className="w-full ps-9 pe-4 py-2 text-xs rounded-xl bg-[#252322] border border-[#5A5759]/40 text-[#FFFFFF] placeholder-[#5A5759] focus:outline-none focus:border-[#BC9368]"
            />
          </div>

          <div className="flex items-center gap-3 justify-between md:justify-end overflow-x-auto pb-1 md:pb-0">
            {/* Status Tabs */}
            <div className="flex items-center gap-1.5">
              {[
                { id: "ALL", labelAr: "الكل", labelEn: "All" },
                { id: "PUBLISHED", labelAr: "المنشورة", labelEn: "Published" },
                { id: "DRAFT", labelAr: "المسودات", labelEn: "Drafts" },
                { id: "ARCHIVED", labelAr: "المؤرشفة", labelEn: "Archived" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterStatus(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    filterStatus === tab.id
                      ? "bg-[#BC9368] text-[#0C0A0A] font-bold shadow-sm"
                      : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] border border-[#5A5759]/30"
                  }`}
                >
                  {locale === "ar" ? tab.labelAr : tab.labelEn}
                </button>
              ))}
            </div>

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center border border-[#5A5759]/40 rounded-xl bg-[#252322] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  viewMode === "grid" ? "bg-[#1B1B1B] text-[#BC9368]" : "text-[#D4D0CD] hover:text-[#FFFFFF]"
                }`}
                title={locale === "ar" ? "عرض بطاقات" : "Grid View"}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  viewMode === "table" ? "bg-[#1B1B1B] text-[#BC9368]" : "text-[#D4D0CD] hover:text-[#FFFFFF]"
                }`}
                title={locale === "ar" ? "عرض جدول" : "Table View"}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Events Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-44 bg-[#252322] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <Card className="py-16 bg-[#252322] border-[#5A5759]/30 text-center">
            <EmptyState
              icon={<FolderOpen className="w-12 h-12 text-[#ABA49D]" />}
              title={
                searchQuery || filterStatus !== "ALL"
                  ? locale === "ar"
                    ? "لم يتم العثور على مناسبات مطابقة"
                    : "No matching events found"
                  : locale === "ar"
                  ? "لا توجد أي مناسبات حالياً"
                  : "No events found"
              }
              description={
                searchQuery || filterStatus !== "ALL"
                  ? locale === "ar"
                    ? "جرب تغيير مصطلح البحث أو إزالة المرشحات."
                    : "Try adjusting your search query or status filter."
                  : locale === "ar"
                  ? "ابدأ بتصميم مناسبتك الأولى بالذكاء الاصطناعي وحدد نوعها وضيوفها وتذاكرها."
                  : "Create your first luxury event using our AI-native studio."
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
        ) : viewMode === "grid" ? (
          /* Grid View */
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedEvents.map((evt) => {
                const eventTitle = evt.title || evt.name || (locale === "ar" ? "مناسبة بدون عنوان" : "Untitled Event");
                const dateString = evt.startDate || evt.startDateTime;
                const formattedDate = dateString
                  ? new Date(dateString).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : locale === "ar"
                  ? "تاريخ غير محدد"
                  : "No date";

                return (
                  <div
                    key={evt.id}
                    className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 hover:border-[#BC9368]/70 p-5 flex flex-col justify-between transition-all group shadow-sm hover:shadow-md"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={evt.status} locale={locale} />
                          <span className="text-[10px] font-mono text-[#BC9368] bg-[#1B1B1B] px-2 py-0.5 rounded border border-[#5A5759]/30">
                            {evt.accessModel || "INVITATION_ONLY"}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#D4D0CD]/70">{formattedDate}</span>
                      </div>

                      <div>
                        <h2 className="text-base font-bold text-[#FFFFFF] mb-1 font-arabic group-hover:text-[#D5B490] transition-colors">
                          {eventTitle}
                        </h2>
                        <p className="text-xs text-[#D4D0CD]/80 line-clamp-2">
                          {evt.description || evt.shortDescription || (locale === "ar" ? "مناسبة استثنائية مصممة عبر إنفايليكس" : "Luxury event by INVAILIX")}
                        </p>
                      </div>

                      {evt.venueName && (
                        <p className="inline-flex items-center gap-1 text-[11px] text-[#BC9368] line-clamp-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{evt.venueName}</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#1B1B1B] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-[#D4D0CD]">
                        <Users className="w-3.5 h-3.5 text-[#BC9368]" />
                        <span>{evt._count?.guests ?? evt.guestsCount ?? 0} {locale === "ar" ? "مدعو" : "guests"}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/events/${evt.id}/gate`}
                          className="p-1.5 rounded-lg bg-[#1B1B1B] text-[#D4D0CD] hover:text-[#BC9368] hover:bg-[#2F2C2B] transition-colors"
                          title={locale === "ar" ? "بوابة التحضير" : "Gate Scanner"}
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </Link>

                        <Link
                          href={`/events/${evt.id}`}
                          className="text-xs font-semibold text-[#BC9368] hover:text-[#D5B490] flex items-center gap-1 bg-[#1B1B1B] px-3 py-1.5 rounded-xl border border-[#BC9368]/30 hover:border-[#BC9368]"
                        >
                          <span>{locale === "ar" ? "لوحة التحكم" : "Manage"}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              locale={locale}
              className="mt-6"
            />
          </div>
        ) : (
          /* Table View */
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{locale === "ar" ? "المناسبة" : "Event"}</TableHead>
                  <TableHead>{locale === "ar" ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{locale === "ar" ? "نموذج الدخول" : "Access"}</TableHead>
                  <TableHead>{locale === "ar" ? "التاريخ" : "Date"}</TableHead>
                  <TableHead>{locale === "ar" ? "الموقع" : "Venue"}</TableHead>
                  <TableHead>{locale === "ar" ? "الضيوف" : "Guests"}</TableHead>
                  <TableHead className="text-end">{locale === "ar" ? "الإجراءات" : "Actions"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedEvents.map((evt) => {
                  const eventTitle = evt.title || evt.name || (locale === "ar" ? "مناسبة بدون عنوان" : "Untitled Event");
                  const dateString = evt.startDate || evt.startDateTime;
                  const formattedDate = dateString
                    ? new Date(dateString).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "—";

                  return (
                    <TableRow key={evt.id}>
                      <TableCell className="font-semibold text-[#FFFFFF]">
                        <Link href={`/events/${evt.id}`} className="hover:text-[#BC9368] transition-colors">
                          {eventTitle}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={evt.status} locale={locale} />
                      </TableCell>
                      <TableCell className="text-xs font-mono text-[#BC9368]">
                        {evt.accessModel || "INVITATION_ONLY"}
                      </TableCell>
                      <TableCell className="text-xs text-[#D4D0CD]">
                        {formattedDate}
                      </TableCell>
                      <TableCell className="text-xs text-[#D4D0CD] max-w-xs truncate">
                        {evt.venueName || "—"}
                      </TableCell>
                      <TableCell className="text-xs text-[#D4D0CD]">
                        {evt._count?.guests ?? evt.guestsCount ?? 0}
                      </TableCell>
                      <TableCell className="text-end">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/events/${evt.id}/gate`}
                            className="p-1 rounded bg-[#1B1B1B] text-[#D4D0CD] hover:text-[#BC9368] transition-colors"
                            title={locale === "ar" ? "بوابة التحضير" : "Gate"}
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            href={`/events/${evt.id}`}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#BC9368]/20 text-[#BC9368] hover:bg-[#BC9368]/30 transition-colors"
                          >
                            {locale === "ar" ? "فتح" : "Open"}
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              locale={locale}
              className="mt-6"
            />
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#0C0A0A]/95 backdrop-blur-md border-t border-[#BC9368]/30 px-6 py-2.5 flex items-center justify-between shadow-[0_-4px_20px_rgba(0,0,0,0.8)]">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-[#D4D0CD] hover:text-[#BC9368]">
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium">{locale === "ar" ? "الرئيسية" : "Home"}</span>
        </Link>
        <Link href="/events" className="flex flex-col items-center gap-1 text-[#BC9368]">
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] font-bold">{locale === "ar" ? "المناسبات" : "Events"}</span>
        </Link>
        <Link href="/events/new" className="flex flex-col items-center gap-1 text-[#D4D0CD] hover:text-[#BC9368]">
          <Mail className="w-5 h-5" />
          <span className="text-[10px] font-medium">{locale === "ar" ? "دعوة جديدة" : "New"}</span>
        </Link>
        <Link href="/pricing" className="flex flex-col items-center gap-1 text-[#D4D0CD] hover:text-[#BC9368]">
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-medium">{locale === "ar" ? "الباقات" : "Plans"}</span>
        </Link>
      </nav>
    </div>
  );
}