"use client";

import React, { useState, useEffect } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from "@sharrifna/ui";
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
} from "lucide-react";

interface GuestManagerProps {
  eventId: string;
  eventSlug: string;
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
  const [searchQuery, setSearchQuery] = useState("");

  // Modals & Drawers
  const [showAddGuestModal, setShowAddGuestModal] = useState(false);
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);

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
      const [guestsRes, groupsRes, metricsRes] = await Promise.all([
        fetch(`/api/v1/events/${eventId}/guests`),
        fetch(`/api/v1/events/${eventId}/guest-groups`),
        fetch(`/api/v1/events/${eventId}/rsvp-metrics`),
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
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Add Group
  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupForm.name.trim()) return;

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
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Generate / Copy Token Link
  const handleCopyInvitationLink = async (guest: any) => {
    try {
      const res = await fetch(`/api/v1/events/${eventId}/guests/${guest.id}/invitation-token`, {
        method: "POST",
      });
      if (res.ok) {
        const json = await res.json();
        const url = json.data.invitationUrl;
        await navigator.clipboard.writeText(url);
        setCopiedGuestId(guest.id);
        setTimeout(() => setCopiedGuestId(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Delete Guest
  const handleDeleteGuest = async (guestId: string) => {
    if (!confirm(locale === "ar" ? "هل أنت متأكد من حذف هذا الضيف؟" : "Are you sure you want to delete this guest?"))
      return;
    try {
      await fetch(`/api/v1/events/${eventId}/guests/${guestId}`, { method: "DELETE" });
      loadAll();
    } catch (err) {
      console.error(err);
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

  // Filtered Guests
  const filteredGuests = guests.filter((g) => {
    if (selectedGroup !== "ALL" && g.guestGroupId !== selectedGroup) return false;
    if (selectedStatus !== "ALL" && g.rsvpStatus !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = g.name.toLowerCase().includes(q);
      const matchMobile = g.mobile && g.mobile.includes(q);
      const matchEmail = g.email && g.email.toLowerCase().includes(q);
      if (!matchName && !matchMobile && !matchEmail) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 text-start">
      {/* 1. Live RSVP Telemetry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <Card className="p-4 bg-[#252322] border-[#5A5759]/40">
          <div className="text-[11px] text-[#D4D0CD] mb-1">{locale === "ar" ? "إجمالي المدعوين" : "Total Guests"}</div>
          <div className="text-2xl font-bold text-[#FFFFFF]">{metrics?.totalGuests || 0}</div>
          <div className="text-[10px] text-[#5A5759] mt-0.5">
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
          <div className="text-[10px] text-[#5A5759] mt-0.5">{locale === "ar" ? "اعتذار رسمي" : "Declined RSVP"}</div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#5A5759]/40 col-span-2 lg:col-span-1">
          <div className="text-[11px] text-[#FF9500] flex items-center gap-1 mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "بانتظار الرد" : "Pending"}</span>
          </div>
          <div className="text-2xl font-bold text-[#FFFFFF]">{metrics?.pendingGuests || 0}</div>
          <div className="text-[10px] text-[#5A5759] mt-0.5">{locale === "ar" ? "لم يؤكدوا بعد" : "Awaiting RSVP"}</div>
        </Card>
      </div>

      {/* 2. Controls & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#252322] p-4 rounded-xl border border-[#5A5759]/30">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[#5A5759] absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === "ar" ? "بحث بالاسم أو الجوال..." : "Search guest or phone..."}
              className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg ps-9 pe-3 py-1.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
            />
          </div>

          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg px-2.5 py-1.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
          >
            <option value="ALL">{locale === "ar" ? "كل المجموعات" : "All Groups"}</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g._count?.guests || 0})
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg px-2.5 py-1.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
          >
            <option value="ALL">{locale === "ar" ? "كل الحالات" : "All Statuses"}</option>
            <option value="CONFIRMED">{locale === "ar" ? "مؤكد" : "Confirmed"}</option>
            <option value="PENDING">{locale === "ar" ? "معلّق" : "Pending"}</option>
            <option value="DECLINED">{locale === "ar" ? "معتذر" : "Declined"}</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowAddGroupModal(true)} className="text-xs">
            <FolderPlus className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
            {locale === "ar" ? "مجموعة جديدة" : "Add Group"}
          </Button>

          <Button variant="secondary" size="sm" onClick={() => setShowImportModal(true)} className="text-xs">
            <Upload className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
            {locale === "ar" ? "استيراد CSV" : "Import CSV"}
          </Button>

          <Button variant="primary" size="sm" onClick={() => setShowAddGuestModal(true)} className="text-xs">
            <UserPlus className="w-3.5 h-3.5 me-1" />
            {locale === "ar" ? "إضافة ضيف" : "Add Guest"}
          </Button>
        </div>
      </div>

      {/* 3. Guests List Table */}
      <Card className="bg-[#252322] border-[#5A5759]/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="bg-[#1B1B1B] text-[#D4D0CD] border-b border-[#5A5759]/40">
              <tr>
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
                  <td colSpan={8} className="py-12 text-center text-[#5A5759]">
                    {locale === "ar"
                      ? "لا يوجد ضيوف مضافين في هذه القائمة حتى الآن"
                      : "No guests found in this list yet"}
                  </td>
                </tr>
              ) : (
                filteredGuests.map((guest) => {
                  const isCopied = copiedGuestId === guest.id;
                  return (
                    <tr key={guest.id} className="hover:bg-[#1B1B1B]/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-[#FFFFFF]">{guest.name}</td>
                      <td className="py-3 px-4">
                        {guest.group ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/30">
                            {guest.group.name}
                          </span>
                        ) : (
                          <span className="text-[#5A5759]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#D4D0CD]">
                        <div>{guest.mobile || "—"}</div>
                        {guest.email && <div className="text-[10px] text-[#5A5759]">{guest.email}</div>}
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
                        <span className="text-[#5A5759]"> / {guest.companionsAllowed}</span>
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
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCopyInvitationLink(guest)}
                          className="text-[11px] py-1 px-2.5 h-auto bg-[#1B1B1B]"
                        >
                          <Copy className="w-3 h-3 me-1 text-[#BC9368]" />
                          {isCopied
                            ? locale === "ar"
                              ? "تم النسخ!"
                              : "Copied!"
                            : locale === "ar"
                            ? "نسخ الرابط"
                            : "Copy Link"}
                        </Button>
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          onClick={() => handleDeleteGuest(guest.id)}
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
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "الاسم الكريم *" : "Guest Name *"}</label>
                <input
                  type="text"
                  required
                  value={guestForm.name}
                  onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                  className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                  placeholder={locale === "ar" ? "أحمد علي" : "Guest Name"}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "رقم الجوال" : "Mobile"}</label>
                  <input
                    type="tel"
                    value={guestForm.mobile}
                    onChange={(e) => setGuestForm({ ...guestForm, mobile: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    placeholder="+966500000000"
                  />
                </div>
                <div>
                  <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "البريد الإلكتروني" : "Email"}</label>
                  <input
                    type="email"
                    value={guestForm.email}
                    onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    placeholder="guest@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "المجموعة" : "Group"}</label>
                  <select
                    value={guestForm.guestGroupId}
                    onChange={(e) => setGuestForm({ ...guestForm, guestGroupId: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                  >
                    <option value="">{locale === "ar" ? "بدون مجموعة" : "No Group"}</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "فئة الدخول" : "Access Tier"}</label>
                  <select
                    value={guestForm.accessType}
                    onChange={(e) => setGuestForm({ ...guestForm, accessType: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                  >
                    <option value="GENERAL">{locale === "ar" ? "عام (General)" : "General"}</option>
                    <option value="VIP">{locale === "ar" ? "كبار الشخصيات (VIP)" : "VIP"}</option>
                    <option value="STAFF">{locale === "ar" ? "طاقم العمل (Staff)" : "Staff"}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1">
                  {locale === "ar" ? "المرافقين المسموح بهم" : "Allowed Companions"}
                </label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={guestForm.companionsAllowed}
                  onChange={(e) => setGuestForm({ ...guestForm, companionsAllowed: Number(e.target.value) })}
                  className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                />
              </div>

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
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "اسم المجموعة *" : "Group Name *"}</label>
                <input
                  type="text"
                  required
                  value={groupForm.name}
                  onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                  className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                  placeholder="عائلة العريس / كبار الزوار"
                />
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "الوصف" : "Description"}</label>
                <input
                  type="text"
                  value={groupForm.description}
                  onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
                  className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                  placeholder="وصف اختياري"
                />
              </div>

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
                    ? "الصق محتوى CSV أو اكتب الأسطر بالصيغة: Name,Mobile,Email,Companions,Group"
                    : "Paste CSV content with headers: Name,Mobile,Email,Companions,Group"}
                </p>
                <textarea
                  rows={8}
                  value={rawCsvText}
                  onChange={(e) => setRawCsvText(e.target.value)}
                  placeholder={`name,mobile,email,companions,group\nFahad Al-Otaibi,+966501112233,fahad@example.com,2,Family\nNoura Al-Ahmad,+966504445566,noura@example.com,1,VIP`}
                  className="w-full font-mono text-[11px] bg-[#1B1B1B] border border-[#5A5759]/40 rounded-xl p-3 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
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
                  <div className="p-2.5 rounded bg-[#FF9500]/10 border border-[#FF9500]/40 text-[#FF9500] text-[11px]">
                    ⚠️{" "}
                    {locale === "ar"
                      ? "تم رصد أرقام أو بريد مكرر مسبقاً في هذه المناسبة"
                      : "Duplicate contacts detected in this event"}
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
                      {previewResult?.validRows?.map((row: any, idx: number) => (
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
    </div>
  );
}
