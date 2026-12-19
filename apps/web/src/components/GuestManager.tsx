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
  Badge,
  ConfirmationDialog,
  Input,
  Select,
  Textarea,
} from "@sharrifna/ui";
import {
  Users,
  UserPlus,
  Upload,
  Link as LinkIcon,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Edit2,
  Copy,
  ExternalLink,
  Search,
  Filter,
  RefreshCw,
  FolderPlus,
  Shield,
  Bookmark,
  CheckSquare,
  Square,
  Layers,
  Sparkles,
  Share2,
  AlertCircle,
  AlertTriangle,
  Download,
} from "lucide-react";

interface GuestManagerProps {
  eventId: string;
  eventSlug: string;
}

interface GuestItem {
  id: string;
  name: string;
  mobile?: string | null;
  email?: string | null;
}

interface CsvPreviewRow {
  name: string;
  mobile?: string | null;
  groupName?: string | null;
  companionsAllowed?: number;
}

export function GuestManager({ eventId, eventSlug }: GuestManagerProps) {
  const { locale, direction } = useDirection();
  const [guests, setGuests] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filter state
  const [selectedGroup, setSelectedGroup] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedSegment, setSelectedSegment] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedSegments, setSavedSegments] = useState<any[]>([]);

  // Selection & Bulk Actions
  const [selectedGuestIds, setSelectedGuestIds] = useState<string[]>([]);
  const [isBulkOperating, setIsBulkOperating] = useState(false);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [bulkTargetGroupId, setBulkTargetGroupId] = useState<string>("");
  const [bulkTargetRsvp, setBulkTargetRsvp] = useState<string>("");

  // Modals & Drawers
  const [showAddGuestModal, setShowAddGuestModal] = useState(false);
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showSaveSegmentModal, setShowSaveSegmentModal] = useState(false);
  const [newSegmentName, setNewSegmentName] = useState("");
  const [newSegmentDescription, setNewSegmentDescription] = useState("");
  const [isSavingSegment, setIsSavingSegment] = useState(false);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);
  const [guestToDelete, setGuestToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeletingGuest, setIsDeletingGuest] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [isExportingCsv, setIsExportingCsv] = useState(false);

  // New Guest Form State
  const [guestForm, setGuestForm] = useState({
    name: "",
    mobile: "",
    email: "",
    guestGroupId: "",
    companionsAllowed: 0,
    accessType: "GENERAL",
    notes: "",
  });

  // New Group Form State
  const [groupForm, setGroupForm] = useState({
    name: "",
    description: "",
  });

  // Import State
  const [importStep, setImportStep] = useState<"UPLOAD" | "PREVIEW" | "DONE">("UPLOAD");
  const [rawCsvText, setRawCsvText] = useState("");
  const [previewResult, setPreviewResult] = useState<any>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Load Data
  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [guestsRes, groupsRes, metricsRes, segmentsRes] = await Promise.all([
        fetch(`/api/v1/events/${eventId}/guests`),
        fetch(`/api/v1/events/${eventId}/guest-groups`),
        fetch(`/api/v1/events/${eventId}/rsvp-metrics`),
        fetch(`/api/v1/events/${eventId}/segments`),
      ]);

      if (guestsRes.ok) {
        const j = await guestsRes.json();
        setGuests(j.data || []);
      }
      if (groupsRes.ok) {
        const j = await groupsRes.json();
        setGroups(j.data || []);
      }
      if (metricsRes.ok) {
        const j = await metricsRes.json();
        setMetrics(j.data || null);
      }
      if (segmentsRes.ok) {
        const j = await segmentsRes.json();
        setSavedSegments(j.data || []);
      }
    } catch (err) {
      console.error("Failed to load guests data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [eventId]);

  // Handle Add Guest
  const handleCreateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestForm.name.trim()) return;
    setShareError(null);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...guestForm,
          guestGroupId: guestForm.guestGroupId || undefined,
        }),
      });

      if (res.ok) {
        setShowAddGuestModal(false);
        setGuestForm({
          name: "",
          mobile: "",
          email: "",
          guestGroupId: "",
          companionsAllowed: 0,
          accessType: "GENERAL",
          notes: "",
        });
        loadAll();
      } else {
        const err = await res.json().catch(() => null);
        setShareError(
          err?.error?.message ||
            (locale === "ar" ? "تعذر إضافة الضيف — يرجى التحقق من البيانات المدخلة." : "Failed to add guest.")
        );
      }
    } catch (err: unknown) {
      setShareError(
        err instanceof Error
          ? err.message
          : locale === "ar"
          ? "حدث خطأ أثناء الاتصال بالخادم لإضافة الضيف."
          : "Network error while adding guest."
      );
    }
  };

  // Handle Add Group
  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupForm.name.trim()) return;
    setShareError(null);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/guest-groups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(groupForm),
      });

      if (res.ok) {
        setShowAddGroupModal(false);
        setGroupForm({ name: "", description: "" });
        loadAll();
      } else {
        const err = await res.json().catch(() => null);
        setShareError(
          err?.error?.message ||
            (locale === "ar" ? "تعذر إنشاء المجموعة حالياً." : "Failed to create guest group.")
        );
      }
    } catch (err: unknown) {
      setShareError(
        err instanceof Error
          ? err.message
          : locale === "ar"
          ? "حدث خطأ أثناء إنشاء المجموعة."
          : "Network error creating group."
      );
    }
  };

  // Handle Generate / Copy Token Link
  const handleCopyInvitationLink = async (guest: GuestItem) => {
    setShareError(null);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/${guest.id}/invitation-token`, {
        method: "POST",
      });
      if (res.ok) {
        const json = await res.json();
        const url = json.data?.invitationUrl;
        if (url) {
          await navigator.clipboard.writeText(url);
          setCopiedGuestId(guest.id);
          setTimeout(() => setCopiedGuestId(null), 3000);
          return;
        }
      }
      const err = await res.json().catch(() => ({}));
      setShareError(err.error?.message || (locale === "ar" ? "تعذر إصدار رابط الدعوة الموثوق لهذا الضيف." : "Failed to issue trusted invitation link."));
    } catch (err: unknown) {
      setShareError(
        (err instanceof Error ? err.message : "") ||
          (locale === "ar" ? "تعذر الاتصال بالخادم لإصدار الرابط." : "Network error generating link.")
      );
    }
  };

  // Handle Manual Direct WhatsApp Share
  const handleShareWhatsApp = async (guest: GuestItem) => {
    setShareError(null);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/${guest.id}/invitation-token`, {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setShareError(err.error?.message || (locale === "ar" ? "تعذر إصدار رابط الدعوة الموثوق لهذا الضيف." : "Failed to issue trusted invitation link."));
        return;
      }
      const json = await res.json();
      const invitationUrl = json.data?.invitationUrl;
      if (!invitationUrl) {
        setShareError(locale === "ar" ? "رابط الدعوة المستخرج غير صالح." : "Extracted invitation link is invalid.");
        return;
      }

      const msg = locale === "ar"
        ? `السلام عليكم ورحمة الله وبركاته\nالأستاذ/ة ${guest.name} الكريم، يسعدنا ويشرفنا دعوتكم لحضور مناسبتنا:\n${invitationUrl}\n\nبانتظار تشريفكم لنا وتأكيد الحضور عبر الرابط.`
        : `Dear ${guest.name},\nYou are cordially invited to attend our event:\n${invitationUrl}\n\nWe look forward to celebrating with you!`;

      const cleanPhone = guest.mobile ? guest.mobile.replace(/[^0-9]/g, "") : "";
      const waUrl = cleanPhone
        ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(msg)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;

      window.open(waUrl, "_blank");
    } catch (err: unknown) {
      setShareError(
        (err instanceof Error ? err.message : "") ||
          (locale === "ar" ? "فشلت مشاركة الرابط عبر واتساب." : "Failed to share on WhatsApp.")
      );
    }
  };

  // Handle Delete Guest Confirmation Flow
  const handleDeleteGuest = (guest: { id: string; name: string }) => {
    setGuestToDelete(guest);
  };

  const handleConfirmDeleteGuest = async () => {
    if (!guestToDelete) return;
    setShareError(null);
    setIsDeletingGuest(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/${guestToDelete.id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setShareError(
          err?.error?.message ||
            (locale === "ar" ? "تعذر حذف الضيف حالياً." : "Failed to delete guest.")
        );
        return;
      }
      setGuestToDelete(null);
      await loadAll();
    } catch (err: unknown) {
      setShareError(
        err instanceof Error
          ? err.message
          : locale === "ar"
          ? "حدث خطأ أثناء حذف الضيف."
          : "Network error deleting guest."
      );
    } finally {
      setIsDeletingGuest(false);
    }
  };

  // CSV Export
  const handleExportCsv = async () => {
    setShareError(null);
    setIsExportingCsv(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/export?type=GUESTS_RSVP`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        setShareError(
          res.status === 403
            ? locale === "ar"
              ? "تصدير قائمة الضيوف متاح لمنظمي المناسبة ومالكها فقط (غير متاح لمشرفي البوابة)."
              : "Guest CSV export requires Organizer or Owner permissions."
            : errJson?.error?.message ||
                (locale === "ar" ? "تعذر تصدير ملف الضيوف حالياً." : "Failed to export guest CSV.")
        );
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get("content-disposition") || "";
      const match = disposition.match(/filename="?([^"]+)"?/i);
      const fileName = match?.[1] || `guests-rsvp-${eventId}.csv`;

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      console.error("CSV export failed", err);
      setShareError(
        locale === "ar" ? "حدث خطأ أثناء تحميل ملف الضيوف." : "An error occurred while exporting CSV."
      );
    } finally {
      setIsExportingCsv(false);
    }
  };

  // CSV Import Preview
  const handlePreviewCsv = async () => {
    if (!rawCsvText.trim()) return;
    const lines = rawCsvText.trim().split("\n");
    if (lines.length < 2) return;

    const headerLine = lines[0];
    if (!headerLine) return;
    const headers = headerLine.split(",").map((h) => h.trim());
    const rows = lines.slice(1).map((line) => {
      const vals = line.split(",").map((v) => v.trim());
      const rowObj: Record<string, any> = {};
      headers.forEach((h, i) => {
        rowObj[h] = vals[i] || "";
      });
      return rowObj;
    });

    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/import/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      if (res.ok) {
        const json = await res.json();
        setPreviewResult(json.data);
        setImportStep("PREVIEW");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CSV Import Commit
  const handleCommitImport = async () => {
    if (!previewResult || !previewResult.validRows) return;
    setIsImporting(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/import/commit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guests: previewResult.validRows }),
      });
      if (res.ok) {
        setImportStep("DONE");
        loadAll();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsImporting(false);
    }
  };

  // Selection & Bulk Operations
  const handleToggleSelectGuest = (id: string) => {
    setSelectedGuestIds((prev) =>
      prev.includes(id) ? prev.filter((gid) => gid !== id) : [...prev, id]
    );
  };

  const handleBulkAssignGroup = async () => {
    if (selectedGuestIds.length === 0 || !bulkTargetGroupId) return;
    setIsBulkOperating(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ASSIGN_GROUP",
          guestIds: selectedGuestIds,
          groupId: bulkTargetGroupId === "NONE" ? null : bulkTargetGroupId,
        }),
      });
      if (res.ok) {
        setSelectedGuestIds([]);
        setBulkTargetGroupId("");
        loadAll();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsBulkOperating(false);
    }
  };

  const handleBulkUpdateRsvp = async () => {
    if (selectedGuestIds.length === 0 || !bulkTargetRsvp) return;
    setIsBulkOperating(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_RSVP",
          guestIds: selectedGuestIds,
          rsvpStatus: bulkTargetRsvp,
        }),
      });
      if (res.ok) {
        setSelectedGuestIds([]);
        setBulkTargetRsvp("");
        loadAll();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsBulkOperating(false);
    }
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedGuestIds.length === 0) return;
    setIsBulkOperating(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "DELETE",
          guestIds: selectedGuestIds,
        }),
      });
      if (res.ok) {
        setSelectedGuestIds([]);
        setShowBulkDeleteDialog(false);
        loadAll();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsBulkOperating(false);
    }
  };

  const handleSaveSegment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSegmentName.trim()) return;
    setIsSavingSegment(true);
    try {
      const filters: Record<string, any> = {};
      if (selectedStatus !== "ALL") filters.rsvpStatus = selectedStatus;
      if (selectedGroup !== "ALL") filters.guestGroupId = selectedGroup;

      const res = await fetch(`/api/v1/events/${eventId}/segments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newSegmentName.trim(),
          description: newSegmentDescription.trim() || undefined,
          filters,
        }),
      });
      if (res.ok) {
        setShowSaveSegmentModal(false);
        setNewSegmentName("");
        setNewSegmentDescription("");
        loadAll();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingSegment(false);
    }
  };

  // Filtered Guests
  const filteredGuests = guests.filter((g) => {
    if (selectedGroup !== "ALL" && g.guestGroupId !== selectedGroup) return false;
    if (selectedStatus !== "ALL" && g.rsvpStatus !== selectedStatus) return false;
    if (selectedSegment !== "ALL") {
      if (selectedSegment === "CONFIRMED_VIP") {
        if (g.rsvpStatus !== "CONFIRMED" || g.accessType !== "VIP") return false;
      } else if (selectedSegment === "PENDING_RSVP") {
        if (g.rsvpStatus !== "PENDING") return false;
      } else if (selectedSegment === "DECLINED") {
        if (g.rsvpStatus !== "DECLINED") return false;
      } else if (selectedSegment === "NOT_CHECKED_IN") {
        if (g.checkIns && g.checkIns.length > 0) return false;
      } else {
        const seg = savedSegments.find((s) => s.id === selectedSegment);
        if (seg && seg.filters) {
          if (seg.filters.rsvpStatus && g.rsvpStatus !== seg.filters.rsvpStatus) return false;
          if (seg.filters.accessType && g.accessType !== seg.filters.accessType) return false;
          if (seg.filters.guestGroupId && g.guestGroupId !== seg.filters.guestGroupId) return false;
        }
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = g.name.toLowerCase().includes(q);
      const matchMobile = g.mobile && g.mobile.includes(q);
      const matchEmail = g.email && g.email.toLowerCase().includes(q);
      const matchDisplayCode = (g.displayCode || g.invitationCode || "").toLowerCase().includes(q);
      const matchTicketRef = (g.ticketReference || g.publicReference || g.id || "").toLowerCase().includes(q);
      if (!matchName && !matchMobile && !matchEmail && !matchDisplayCode && !matchTicketRef) return false;
    }
    return true;
  });

  const allFilteredSelected =
    filteredGuests.length > 0 && filteredGuests.every((g) => selectedGuestIds.includes(g.id));

  const handleToggleSelectAll = () => {
    if (allFilteredSelected) {
      const filteredIdSet = new Set(filteredGuests.map((g) => g.id));
      setSelectedGuestIds((prev) => prev.filter((id) => !filteredIdSet.has(id)));
    } else {
      const combined = new Set([...selectedGuestIds, ...filteredGuests.map((g) => g.id)]);
      setSelectedGuestIds(Array.from(combined));
    }
  };

  return (
    <div className="space-y-6 text-start">
      {/* 1. Live RSVP Telemetry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <Card className="p-4 bg-[#252322] border-[#5A5759]/40">
          <div className="text-[11px] text-[#D4D0CD] mb-1">{locale === "ar" ? "إجمالي المدعوين" : "Total Guests"}</div>
          <div className="text-2xl font-bold text-[#FFFFFF]">{metrics?.totalGuests || 0}</div>
          <div className="text-[10px] text-[#ABA49D] mt-0.5">
            {metrics?.responseRatePercentage || 0}% {locale === "ar" ? "نسبة الاستجابة" : "Responded"}
          </div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#5A5759]/40">
          <div className="text-[11px] text-[#34C759] flex items-center gap-1 mb-1">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "المؤكد حضورهم" : "Confirmed"}</span>
          </div>
          <div className="text-2xl font-bold text-[#FFFFFF]">{metrics?.confirmedGuests || 0}</div>
          <div className="text-[10px] text-[#D4D0CD] mt-0.5">
            +{metrics?.confirmedCompanions || 0} {locale === "ar" ? "مرافقين" : "Companions"}
          </div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#BC9368]/60 shadow-[0_0_15px_rgba(188,147,104,0.15)]">
          <div className="text-[11px] text-[#BC9368] font-semibold mb-1">
            {locale === "ar" ? "إجمالي الحضور المتوقع" : "Expected Headcount"}
          </div>
          <div className="text-2xl font-bold text-[#BC9368]">{metrics?.totalExpectedHeadcount || 0}</div>
          <div className="text-[10px] text-[#D4D0CD] mt-0.5">
            {locale === "ar" ? "الضيوف + المرافقين" : "Guests + Companions"}
          </div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#5A5759]/40">
          <div className="text-[11px] text-[#FF3B30] flex items-center gap-1 mb-1">
            <XCircle className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "المعتذرون" : "Declined"}</span>
          </div>
          <div className="text-2xl font-bold text-[#FFFFFF]">{metrics?.declinedGuests || 0}</div>
          <div className="text-[10px] text-[#ABA49D] mt-0.5">{locale === "ar" ? "اعتذار رسمي" : "Declined RSVP"}</div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#5A5759]/40 col-span-2 lg:col-span-1">
          <div className="text-[11px] text-[#FF9500] flex items-center gap-1 mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "بانتظار الرد" : "Pending"}</span>
          </div>
          <div className="text-2xl font-bold text-[#FFFFFF]">{metrics?.pendingGuests || 0}</div>
          <div className="text-[10px] text-[#ABA49D] mt-0.5">{locale === "ar" ? "لم يؤكدوا بعد" : "Awaiting RSVP"}</div>
        </Card>
      </div>

      {/* Messaging Mode Distinction Banner */}
      {shareError && (
        <div className="p-3.5 rounded-2xl bg-red-950/40 border border-red-500/50 flex items-center justify-between gap-3 text-xs text-red-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{shareError}</span>
          </div>
          <button
            type="button"
            onClick={() => setShareError(null)}
            className="text-red-400 hover:text-red-200 text-xs underline"
          >
            {locale === "ar" ? "إغلاق" : "Dismiss"}
          </button>
        </div>
      )}

      <div className="p-4 rounded-2xl bg-[#252322] border border-[#5A5759]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="font-bold text-white">
              {locale === "ar" ? "مشاركة الروابط المخصصة عبر واتساب:" : "Direct WhatsApp Sharing:"}
            </span>
            <span className="text-emerald-400 font-semibold">
              {locale === "ar" ? "جاهزة ومفعلة فوراً (مجاناً)" : "Ready & Active (Zero Setup)"}
            </span>
          </div>
          <p className="text-[11px] text-[#D4D0CD]">
            {locale === "ar"
              ? "يمكنك نسخ الروابط أو الضغط على زر «واتساب» لمشاركة الدعوة مباشرة عبر التطبيق مع كل ضيف دون أي تكلفة."
              : "Share custom tokens directly via WhatsApp app/web at zero cost without third-party subscriptions."}
          </p>
        </div>

        <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-amber-500/30 text-[11px] text-amber-300/90 flex items-center gap-2 shrink-0">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {locale === "ar"
              ? "الإرسال الآلي الجماعي (SMS / WhatsApp Gateway) يتطلب مزوداً معتمداً مثل Unifonic أو Twilio."
              : "Automated bulk gateway requires verified provider credentials (Unifonic / Twilio)."}
          </span>
        </div>
      </div>

      {/* 2. Controls & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#252322] p-4 rounded-xl border border-[#5A5759]/30">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[#ABA49D] absolute start-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === "ar" ? "بحث بالاسم أو الجوال..." : "Search guest or phone..."}
              className="h-9 ps-9 text-xs"
            />
          </div>

          <Select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="h-9 text-xs min-w-[130px]"
          >
            <option value="ALL">{locale === "ar" ? "كل المجموعات" : "All Groups"}</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g._count?.guests || 0})
              </option>
            ))}
          </Select>

          <Select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-9 text-xs min-w-[110px]"
          >
            <option value="ALL">{locale === "ar" ? "كل الحالات" : "All Statuses"}</option>
            <option value="CONFIRMED">{locale === "ar" ? "مؤكد" : "Confirmed"}</option>
            <option value="PENDING">{locale === "ar" ? "معلّق" : "Pending"}</option>
            <option value="DECLINED">{locale === "ar" ? "معتذر" : "Declined"}</option>
          </Select>

          <Select
            value={selectedSegment}
            onChange={(e) => setSelectedSegment(e.target.value)}
            className="h-9 text-xs min-w-[140px]"
          >
            <option value="ALL">{locale === "ar" ? "كل الشرائح" : "All Segments"}</option>
            <option value="CONFIRMED_VIP">{locale === "ar" ? "VIP المؤكدون" : "Confirmed VIPs"}</option>
            <option value="PENDING_RSVP">{locale === "ar" ? "بانتظار الرد (Pending)" : "Pending RSVP"}</option>
            <option value="DECLINED">{locale === "ar" ? "المعتذرون" : "Declined"}</option>
            <option value="NOT_CHECKED_IN">{locale === "ar" ? "لم يحضروا بعد" : "Not Checked In"}</option>
            {savedSegments.map((s) => (
              <option key={s.id} value={s.id}>
                ★ {s.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowSaveSegmentModal(true)}
            className="text-xs"
            title={locale === "ar" ? "حفظ التصفية الحالية كشريحة" : "Save current filter as segment"}
          >
            <Bookmark className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
            {locale === "ar" ? "حفظ كشريحة" : "Save Segment"}
          </Button>

          <Button variant="secondary" size="sm" onClick={() => setShowAddGroupModal(true)} className="text-xs">
            <FolderPlus className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
            {locale === "ar" ? "مجموعة جديدة" : "Add Group"}
          </Button>

          <Button variant="secondary" size="sm" onClick={() => setShowImportModal(true)} className="text-xs">
            <Upload className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
            {locale === "ar" ? "استيراد CSV" : "Import CSV"}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            disabled={isExportingCsv}
            className="text-xs"
            title={locale === "ar" ? "تصدير قائمة الضيوف وحالات الحضور CSV" : "Export guests and RSVP status CSV"}
          >
            <Download className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
            {isExportingCsv
              ? locale === "ar"
                ? "جاري التصدير..."
                : "Exporting..."
              : locale === "ar"
              ? "تصدير CSV"
              : "Export CSV"}
          </Button>

          <Button variant="primary" size="sm" onClick={() => setShowAddGuestModal(true)} className="text-xs">
            <UserPlus className="w-3.5 h-3.5 me-1" />
            {locale === "ar" ? "إضافة ضيف" : "Add Guest"}
          </Button>
        </div>
      </div>

      {/* 2.5 Bulk Actions Floating Bar */}
      {selectedGuestIds.length > 0 && (
        <div className="p-3 bg-[#1B1B1B] rounded-xl border border-[#BC9368]/50 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#BC9368] text-[#0C0A0A] font-bold text-xs flex items-center justify-center">
              {selectedGuestIds.length}
            </span>
            <span className="text-xs font-semibold text-white">
              {locale === "ar" ? "ضيوف محددون للعمليات الجماعية" : "guests selected"}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Assign Group */}
            <div className="flex items-center gap-1.5">
              <Select
                value={bulkTargetGroupId}
                onChange={(e) => setBulkTargetGroupId(e.target.value)}
                className="h-8 text-xs min-w-[120px]"
              >
                <option value="">{locale === "ar" ? "اختر مجموعة..." : "Choose group..."}</option>
                <option value="NONE">{locale === "ar" ? "بدون مجموعة" : "No Group"}</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="secondary"
                disabled={!bulkTargetGroupId || isBulkOperating}
                onClick={handleBulkAssignGroup}
                className="h-8 text-xs"
              >
                {locale === "ar" ? "تعيين" : "Assign"}
              </Button>
            </div>

            {/* Update RSVP */}
            <div className="flex items-center gap-1.5">
              <Select
                value={bulkTargetRsvp}
                onChange={(e) => setBulkTargetRsvp(e.target.value)}
                className="h-8 text-xs min-w-[110px]"
              >
                <option value="">{locale === "ar" ? "تغيير الحضور..." : "RSVP status..."}</option>
                <option value="CONFIRMED">{locale === "ar" ? "تأكيد" : "Confirm"}</option>
                <option value="PENDING">{locale === "ar" ? "تعليق" : "Pending"}</option>
                <option value="DECLINED">{locale === "ar" ? "اعتذار" : "Decline"}</option>
              </Select>
              <Button
                size="sm"
                variant="secondary"
                disabled={!bulkTargetRsvp || isBulkOperating}
                onClick={handleBulkUpdateRsvp}
                className="h-8 text-xs"
              >
                {locale === "ar" ? "تحديث" : "Update"}
              </Button>
            </div>

            {/* Bulk Delete */}
            <Button
              size="sm"
              variant="danger"
              disabled={isBulkOperating}
              onClick={() => setShowBulkDeleteDialog(true)}
              className="h-8 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5 me-1" />
              {locale === "ar" ? "حذف" : "Delete"}
            </Button>

            {/* Clear selection */}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedGuestIds([])}
              className="h-8 text-xs text-[#D4D0CD]"
            >
              {locale === "ar" ? "إلغاء التحديد" : "Deselect"}
            </Button>
          </div>
        </div>
      )}

      {/* 3. Guests List Table */}
      <Card className="bg-[#252322] border-[#5A5759]/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="bg-[#1B1B1B] text-[#D4D0CD] border-b border-[#5A5759]/40">
              <tr>
                <th className="py-3 px-3 text-center w-10">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={handleToggleSelectAll}
                    className="rounded bg-[#252322] border-[#5A5759] text-[#BC9368] focus:ring-0 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-4 text-start font-medium">{locale === "ar" ? "الاسم" : "Name"}</th>
                <th className="py-3 px-4 text-start font-medium">{locale === "ar" ? "المجموعة" : "Group"}</th>
                <th className="py-3 px-4 text-start font-medium">{locale === "ar" ? "التواصل" : "Contact"}</th>
                <th className="py-3 px-4 text-start font-medium">{locale === "ar" ? "نوع الدخول" : "Access"}</th>
                <th className="py-3 px-4 text-start font-medium">{locale === "ar" ? "المرافقين" : "Companions"}</th>
                <th className="py-3 px-4 text-start font-medium">{locale === "ar" ? "حالة الحضور" : "RSVP Status"}</th>
                <th className="py-3 px-4 text-center font-medium">{locale === "ar" ? "رابط الدعوة" : "Invitation"}</th>
                <th className="py-3 px-4 text-end font-medium">{locale === "ar" ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#5A5759]/20">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#ABA49D]">
                    {locale === "ar"
                      ? "لا يوجد ضيوف مضافين في هذه القائمة حتى الآن"
                      : "No guests found in this list yet"}
                  </td>
                </tr>
              ) : (
                filteredGuests.map((guest) => {
                  const isCopied = copiedGuestId === guest.id;
                  const isSelected = selectedGuestIds.includes(guest.id);
                  return (
                    <tr
                      key={guest.id}
                      className={`hover:bg-[#1B1B1B]/40 transition-colors ${
                        isSelected ? "bg-[#1B1B1B]/70" : ""
                      }`}
                    >
                      <td className="py-3 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectGuest(guest.id)}
                          className="rounded bg-[#252322] border-[#5A5759] text-[#BC9368] focus:ring-0 cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#FFFFFF]">{guest.name}</td>
                      <td className="py-3 px-4">
                        {guest.group ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/30">
                            {guest.group.name}
                          </span>
                        ) : (
                          <span className="text-[#ABA49D]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#D4D0CD]">
                        <div>{guest.mobile || "—"}</div>
                        {guest.email && <div className="text-[10px] text-[#ABA49D]">{guest.email}</div>}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            guest.accessType === "VIP"
                              ? "bg-[#BC9368]/20 text-[#BC9368]"
                              : guest.accessType === "STAFF"
                              ? "bg-purple-900/30 text-purple-300"
                              : "bg-neutral-800 text-[#D4D0CD]"
                          }`}
                        >
                          {guest.accessType}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[#FFFFFF] font-medium">{guest.companionsConfirmed}</span>
                        <span className="text-[#ABA49D]"> / {guest.companionsAllowed}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            guest.rsvpStatus === "CONFIRMED"
                              ? "success"
                              : guest.rsvpStatus === "DECLINED"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {guest.rsvpStatus === "CONFIRMED"
                            ? locale === "ar"
                              ? "مؤكد"
                              : "Confirmed"
                            : guest.rsvpStatus === "DECLINED"
                            ? locale === "ar"
                              ? "معتذر"
                              : "Declined"
                            : locale === "ar"
                            ? "بانتظار الرد"
                            : "Pending"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleCopyInvitationLink(guest)}
                            className="text-[11px] py-1 px-2.5 h-auto bg-[#1B1B1B]"
                            title={locale === "ar" ? "نسخ رابط الدعوة المخصص" : "Copy Guest Link"}
                          >
                            <Copy className="w-3 h-3 me-1 text-[#BC9368]" />
                            {isCopied
                              ? locale === "ar"
                                ? "تم النسخ!"
                                : "Copied!"
                              : locale === "ar"
                              ? "نسخ"
                              : "Copy"}
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleShareWhatsApp(guest)}
                            className="text-[11px] py-1 px-2.5 h-auto bg-[#1B1B1B] border-emerald-500/40 text-emerald-400 hover:bg-emerald-950/40"
                            title={locale === "ar" ? "مشاركة يدوية عبر واتساب (مجاناً وفورياً)" : "Share via WhatsApp (Instant)"}
                          >
                            <Share2 className="w-3 h-3 me-1 text-emerald-400" />
                            <span>{locale === "ar" ? "واتساب" : "WhatsApp"}</span>
                          </Button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          onClick={() => handleDeleteGuest({ id: guest.id, name: guest.name })}
                          className="text-[#FF3B30] hover:text-red-400 p-1 rounded transition-colors"
                          title="حذف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal: Add Guest */}
      {showAddGuestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-[#252322] border border-[#BC9368]/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-[#FFFFFF]">
              {locale === "ar" ? "إضافة ضيف جديد" : "Add New Guest"}
            </h3>
            <form onSubmit={handleCreateGuest} className="space-y-3 text-xs">
              <Input
                label={locale === "ar" ? "الاسم الكريم *" : "Guest Name *"}
                required
                value={guestForm.name}
                onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                placeholder={locale === "ar" ? "أحمد" : "Guest Name"}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label={locale === "ar" ? "رقم الجوال" : "Mobile"}
                  type="tel"
                  value={guestForm.mobile}
                  onChange={(e) => setGuestForm({ ...guestForm, mobile: e.target.value })}
                  placeholder="+966500000000"
                />
                <Input
                  label={locale === "ar" ? "البريد الإلكتروني" : "Email"}
                  type="email"
                  value={guestForm.email}
                  onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                  placeholder="guest@example.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Select
                  label={locale === "ar" ? "المجموعة" : "Group"}
                  value={guestForm.guestGroupId}
                  onChange={(e) => setGuestForm({ ...guestForm, guestGroupId: e.target.value })}
                >
                  <option value="">{locale === "ar" ? "بدون مجموعة" : "No Group"}</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </Select>

                <Select
                  label={locale === "ar" ? "فئة الدخول" : "Access Tier"}
                  value={guestForm.accessType}
                  onChange={(e) => setGuestForm({ ...guestForm, accessType: e.target.value })}
                >
                  <option value="GENERAL">{locale === "ar" ? "عام (General)" : "General"}</option>
                  <option value="VIP">{locale === "ar" ? "كبار الشخصيات (VIP)" : "VIP"}</option>
                  <option value="STAFF">{locale === "ar" ? "طاقم العمل (Staff)" : "Staff"}</option>
                </Select>
              </div>

              <Input
                label={locale === "ar" ? "المرافقين المسموح بهم" : "Allowed Companions"}
                type="number"
                min="0"
                max="10"
                value={guestForm.companionsAllowed}
                onChange={(e) => setGuestForm({ ...guestForm, companionsAllowed: Number(e.target.value) })}
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#5A5759]/30">
                <Button type="button" variant="secondary" onClick={() => setShowAddGuestModal(false)}>
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </Button>
                <Button type="submit" variant="primary">
                  {locale === "ar" ? "حفظ الضيف" : "Save Guest"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Group */}
      {showAddGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-[#252322] border border-[#BC9368]/40 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-[#FFFFFF]">
              {locale === "ar" ? "إضافة مجموعة ضيوف" : "Add Guest Group"}
            </h3>
            <form onSubmit={handleCreateGroup} className="space-y-3 text-xs">
              <Input
                label={locale === "ar" ? "اسم المجموعة *" : "Group Name *"}
                required
                value={groupForm.name}
                onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                placeholder="عائلة العريس / كبار الزوار"
              />

              <Input
                label={locale === "ar" ? "الوصف" : "Description"}
                value={groupForm.description}
                onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
                placeholder="وصف اختياري"
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#5A5759]/30">
                <Button type="button" variant="secondary" onClick={() => setShowAddGroupModal(false)}>
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </Button>
                <Button type="submit" variant="primary">
                  {locale === "ar" ? "إنشاء المجموعة" : "Create Group"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Bulk CSV Import Wizard */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-[#252322] border border-[#BC9368]/40 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
              <h3 className="text-base font-bold text-[#FFFFFF]">
                {locale === "ar" ? "استيراد الضيوف من ملف CSV" : "Bulk CSV Guest Import"}
              </h3>
              <Badge variant="neutral">{importStep}</Badge>
            </div>

            {importStep === "UPLOAD" && (
              <div className="space-y-4 text-xs">
                <p className="text-[#D4D0CD]">
                  {locale === "ar"
                    ? "الصق محتوى CSV أو ارفع ملفك مباشرة بالصيغة: Name,Mobile,Email,Companions,Group"
                    : "Paste CSV content or upload a file directly with headers: Name,Mobile,Email,Companions,Group"}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-[#1B1B1B] border border-dashed border-[#BC9368]/50">
                  <div className="flex items-center gap-2 text-[11px] text-[#D4D0CD]">
                    <Upload className="w-4 h-4 text-[#BC9368]" />
                    <span>{locale === "ar" ? "رفع ملف CSV مباشرة من جهازك:" : "Or upload a CSV file directly:"}</span>
                  </div>
                  <label className="cursor-pointer bg-[#252322] hover:bg-[#2F2C2B] text-[#BC9368] hover:text-[#FFFFFF] border border-[#BC9368]/40 px-3 py-1.5 rounded-lg text-xs font-medium transition-all">
                    <span>{locale === "ar" ? "اختيار ملف CSV" : "Choose CSV File"}</span>
                    <input
                      type="file"
                      accept=".csv,text/csv,text/plain"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const text = event.target?.result as string;
                            if (text) setRawCsvText(text);
                          };
                          reader.readAsText(file);
                        }
                      }}
                    />
                  </label>
                </div>

                <Textarea
                  rows={6}
                  value={rawCsvText}
                  onChange={(e) => setRawCsvText(e.target.value)}
                  placeholder={`name,mobile,email,companions,group\nFahad Al-Otaibi,+966501112233,fahad@example.com,2,Family\nNoura Al-Ahmad,+966504445566,noura@example.com,1,VIP`}
                  className="font-mono text-[11px]"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setShowImportModal(false)}>
                    {locale === "ar" ? "إلغاء" : "Cancel"}
                  </Button>
                  <Button variant="primary" onClick={handlePreviewCsv}>
                    {locale === "ar" ? "فحص ومعاينة البيانات" : "Preview & Validate"}
                  </Button>
                </div>
              </div>
            )}

            {importStep === "PREVIEW" && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded bg-[#1B1B1B] border border-[#34C759]/40">
                    <span className="text-[#34C759] font-bold block">{previewResult?.validRows?.length || 0}</span>
                    <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "صفوف سليمة" : "Valid Rows"}</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#1B1B1B] border border-[#FF3B30]/40">
                    <span className="text-[#FF3B30] font-bold block">{previewResult?.invalidRows?.length || 0}</span>
                    <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "صفوف خاطئة" : "Invalid Rows"}</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#1B1B1B] border border-[#FF9500]/40">
                    <span className="text-[#FF9500] font-bold block">
                      {previewResult?.duplicateWarnings?.length || 0}
                    </span>
                    <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "تحذير تكرار" : "Duplicate Warnings"}</span>
                  </div>
                </div>

                {previewResult?.duplicateWarnings?.length > 0 && (
                  <div className="p-2.5 rounded bg-[#FF9500]/10 border border-[#FF9500]/40 text-[#FF9500] text-[11px] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {locale === "ar"
                        ? "تم رصد أرقام أو بريد مكرر مسبقاً في هذه المناسبة"
                        : "Duplicate contacts detected in this event"}
                    </span>
                  </div>
                )}

                <div className="max-h-56 overflow-y-auto border border-[#5A5759]/30 rounded-lg">
                  <table className="w-full text-[11px]">
                    <thead className="bg-[#1B1B1B] text-[#D4D0CD] sticky top-0">
                      <tr>
                        <th className="p-2 text-start">Name</th>
                        <th className="p-2 text-start">Mobile</th>
                        <th className="p-2 text-start">Group</th>
                        <th className="p-2 text-start">Companions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#5A5759]/20">
                      {previewResult?.validRows?.map((row: CsvPreviewRow, idx: number) => (
                        <tr key={idx}>
                          <td className="p-2 font-medium text-[#FFFFFF]">{row.name}</td>
                          <td className="p-2 text-[#D4D0CD]">{row.mobile || "—"}</td>
                          <td className="p-2 text-[#BC9368]">{row.groupName || "—"}</td>
                          <td className="p-2 text-[#FFFFFF]">{row.companionsAllowed}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-[#5A5759]/30">
                  <Button variant="secondary" onClick={() => setImportStep("UPLOAD")}>
                    {locale === "ar" ? "تعديل البيانات" : "Back & Edit"}
                  </Button>
                  <Button variant="primary" disabled={isImporting} onClick={handleCommitImport}>
                    {isImporting
                      ? locale === "ar"
                        ? "جارٍ الحفظ..."
                        : "Importing..."
                      : locale === "ar"
                      ? "تأكيد واستيراد الضيوف"
                      : "Commit Import"}
                  </Button>
                </div>
              </div>
            )}

            {importStep === "DONE" && (
              <div className="py-6 text-center space-y-4 text-xs">
                <CheckCircle className="w-12 h-12 text-[#34C759] mx-auto" />
                <h4 className="text-sm font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "تم استيراد الضيوف بنجاح!" : "Guests Imported Successfully!"}
                </h4>
                <p className="text-[#D4D0CD]">
                  {locale === "ar"
                    ? "تم إنشاء حسابات الضيوف وتوليد روابط الدعوات المخصصة لهم."
                    : "Guest records and secure tokenized invitation links created."}
                </p>
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowImportModal(false);
                    setImportStep("UPLOAD");
                    setRawCsvText("");
                  }}
                >
                  {locale === "ar" ? "إغلاق والعودة للقائمة" : "Close & View List"}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Confirmation Dialog for Deleting Guest */}
      <ConfirmationDialog
        isOpen={!!guestToDelete}
        onClose={() => setGuestToDelete(null)}
        onConfirm={handleConfirmDeleteGuest}
        isLoading={isDeletingGuest}
        title={locale === "ar" ? "حذف بيانات الضيف" : "Delete Guest"}
        description={
          locale === "ar"
            ? `هل أنت متأكد من رغبتك في حذف الضيف "${guestToDelete?.name}" نهائياً من سجلات هذه المناسبة؟ سيتم إلغاء رابط دعوته وأي بطاقات مرتبطة به.`
            : `Are you sure you want to permanently delete guest "${guestToDelete?.name}"? Their invitation link and access tickets will be revoked.`
        }
        confirmLabel={locale === "ar" ? "نعم، حذف الضيف" : "Yes, Delete Guest"}
        cancelLabel={locale === "ar" ? "إلغاء التراجع" : "Cancel"}
        variant="danger"
      />

      {/* Confirmation Dialog for Bulk Deleting Guests */}
      <ConfirmationDialog
        isOpen={showBulkDeleteDialog}
        onClose={() => setShowBulkDeleteDialog(false)}
        onConfirm={handleConfirmBulkDelete}
        isLoading={isBulkOperating}
        title={locale === "ar" ? "تأكيد حذف مجموعة ضيوف" : "Confirm Bulk Delete"}
        description={
          locale === "ar"
            ? `هل أنت متأكد من حذف ${selectedGuestIds.length} ضيف محدد نهائياً؟ سيتم إلغاء جميع روابط الدعوات المرتبطة بهم.`
            : `Are you sure you want to permanently delete ${selectedGuestIds.length} selected guests? All invitation links will be revoked.`
        }
        confirmLabel={locale === "ar" ? `نعم، حذف (${selectedGuestIds.length}) ضيف` : `Yes, Delete (${selectedGuestIds.length})`}
        cancelLabel={locale === "ar" ? "إلغاء" : "Cancel"}
        variant="danger"
      />

      {/* Save Segment Modal */}
      {showSaveSegmentModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#252322] border border-[#5A5759]/40 rounded-2xl w-full max-w-md p-6 space-y-4 text-start">
            <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-[#BC9368]" />
                <h3 className="text-base font-bold text-[#FFFFFF] font-arabic">
                  {locale === "ar" ? "حفظ التصفية الحالية كشريحة ذكية" : "Save as Smart Segment"}
                </h3>
              </div>
              <button onClick={() => setShowSaveSegmentModal(false)} className="text-[#ABA49D] hover:text-[#FFFFFF]">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSegment} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#D4D0CD] mb-1 font-medium">
                  {locale === "ar" ? "اسم الشريحة *" : "Segment Name *"}
                </label>
                <Input
                  required
                  value={newSegmentName}
                  onChange={(e) => setNewSegmentName(e.target.value)}
                  placeholder={locale === "ar" ? "مثال: كبار الشخصيات المؤكدين" : "e.g. VIP Confirmed"}
                />
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-medium">
                  {locale === "ar" ? "وصف اختياري" : "Description (optional)"}
                </label>
                <Textarea
                  rows={2}
                  value={newSegmentDescription}
                  onChange={(e) => setNewSegmentDescription(e.target.value)}
                  placeholder={locale === "ar" ? "وصف يوضح هدف هذه الشريحة" : "Describe the purpose of this segment"}
                />
              </div>

              <div className="p-3 bg-[#1B1B1B] rounded-xl text-[11px] text-[#D4D0CD] space-y-1 border border-[#5A5759]/20">
                <p className="font-semibold text-white">{locale === "ar" ? "معايير التصفية المطبقة:" : "Active Filters:"}</p>
                <p>• {locale === "ar" ? `حالة الحضور: ${selectedStatus}` : `RSVP Status: ${selectedStatus}`}</p>
                <p>• {locale === "ar" ? `المجموعة: ${selectedGroup}` : `Group: ${selectedGroup}`}</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" type="button" onClick={() => setShowSaveSegmentModal(false)}>
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </Button>
                <Button variant="primary" type="submit" isLoading={isSavingSegment}>
                  {locale === "ar" ? "حفظ الشريحة" : "Save Segment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
