"use client";

import React, { useEffect, useState } from "react";
import { Alert, Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Select } from "@sharrifna/ui";
import { Shield, Trash2, UserPlus, Users, X } from "lucide-react";

interface TeamMemberItem {
  id: string;
  userId: string;
  organizationId: string;
  role: "OWNER" | "ORGANIZER" | "STAFF";
  fullName: string;
  email: string;
  createdAt: string;
}

interface TeamLimitInfo {
  allowed: boolean;
  currentCount: number;
  maxLimit: number;
  remaining: number;
}

interface TeamMembersPanelProps {
  organizationId?: string | null;
  currentRole?: "OWNER" | "ORGANIZER" | "STAFF" | string | null;
  isPlatformAdmin?: boolean;
  locale: "ar" | "en";
}

const ROLE_LABELS = {
  ar: {
    OWNER: "مالك الحساب (OWNER)",
    ORGANIZER: "منظم مناسبة (ORGANIZER)",
    STAFF: "مشرف بوابة (STAFF)",
  },
  en: {
    OWNER: "Owner",
    ORGANIZER: "Organizer",
    STAFF: "Gate Staff",
  },
};

export function TeamMembersTriggerAndModal({
  organizationId,
  currentRole,
  isPlatformAdmin = false,
  locale,
}: TeamMembersPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [members, setMembers] = useState<TeamMemberItem[]>([]);
  const [teamLimit, setTeamLimit] = useState<TeamLimitInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "STAFF" as "ORGANIZER" | "STAFF",
  });

  const canManageTeam = currentRole === "OWNER" || isPlatformAdmin;
  const isStaffOnly = currentRole === "STAFF" && !isPlatformAdmin;

  const loadMembers = async () => {
    if (!organizationId || isStaffOnly) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/organizations/${organizationId}/members`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(
          json?.error?.message ||
            (locale === "ar" ? "تعذر تحميل أعضاء الفريق." : "Failed to load team members.")
        );
        return;
      }
      setMembers(json.data?.members || []);
      setTeamLimit(json.data?.teamLimit || null);
    } catch {
      setError(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Network error loading team members.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && organizationId && !isStaffOnly) {
      loadMembers();
    }
  }, [isOpen, organizationId, isStaffOnly]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizationId || !canManageTeam) return;
    setIsMutating(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/v1/organizations/${organizationId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(
          json?.error?.message ||
            (locale === "ar" ? "فشل إضافة عضو الفريق." : "Failed to add team member.")
        );
        return;
      }
      setForm({ fullName: "", email: "", password: "", role: "STAFF" });
      setSuccessMsg(
        locale === "ar" ? "تمت إضافة عضو الفريق وتعيين صلاحيته بنجاح." : "Team member added successfully."
      );
      await loadMembers();
    } catch {
      setError(locale === "ar" ? "حدث خطأ أثناء إضافة العضو." : "Failed to add member.");
    } finally {
      setIsMutating(false);
    }
  };

  const handleRoleChange = async (userId: string, role: "OWNER" | "ORGANIZER" | "STAFF") => {
    if (!organizationId || !canManageTeam) return;
    setIsMutating(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/v1/organizations/${organizationId}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(
          json?.error?.message ||
            (locale === "ar" ? "تعذر تعديل الصلاحية." : "Failed to update role.")
        );
        return;
      }
      setSuccessMsg(locale === "ar" ? "تم تحديث صلاحية العضو." : "Member role updated.");
      await loadMembers();
    } catch {
      setError(locale === "ar" ? "تعذر تعديل الصلاحية." : "Failed to update role.");
    } finally {
      setIsMutating(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!organizationId || !canManageTeam) return;
    setIsMutating(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(
        `/api/v1/organizations/${organizationId}/members?userId=${encodeURIComponent(userId)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(
          json?.error?.message ||
            (locale === "ar" ? "تعذر إزالة العضو." : "Failed to remove team member.")
        );
        return;
      }
      setSuccessMsg(locale === "ar" ? "تمت إزالة العضو من فريق المناسبة." : "Team member removed.");
      await loadMembers();
    } catch {
      setError(locale === "ar" ? "تعذر إزالة العضو." : "Failed to remove member.");
    } finally {
      setIsMutating(false);
    }
  };

  if (isStaffOnly) {
    return (
      <Badge variant="gold" className="border border-amber-500/40 bg-amber-950/30 text-amber-200">
        <Shield className="w-3 h-3 me-1 text-amber-400" />
        {locale === "ar" ? "صلاحية مشرف بوابة (STAFF)" : "Gate Staff Scope (STAFF)"}
      </Badge>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        data-testid="open-team-permissions-btn"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#BC9368]/40 bg-[#BC9368]/10 px-3 py-1 text-xs font-semibold text-[#D5B490] hover:bg-[#BC9368]/20 transition-colors"
      >
        <Users className="w-3.5 h-3.5 text-[#BC9368]" />
        <span>{locale === "ar" ? "فريق المناسبة والصلاحيات" : "Team & Permissions"}</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={locale === "ar" ? "فريق المناسبة والصلاحيات" : "Team & Permissions"}
        >
          <Card className="w-full max-w-2xl border-[#BC9368]/40 bg-[#1B1B1B] text-white shadow-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#5A5759]/30 pb-4">
              <div>
                <CardTitle className="text-base font-bold font-arabic flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#BC9368]" />
                  <span>{locale === "ar" ? "فريق المناسبة والصلاحيات (RBAC)" : "Event Team & RBAC Permissions"}</span>
                </CardTitle>
                <p className="text-xs text-[#D4D0CD] mt-1">
                  {locale === "ar"
                    ? "أضف منظمين (ORGANIZER) لإدارة الضيوف والتصاميم، أو مشرفي بوابات (STAFF) للتحقق عند الدخول فقط."
                    : "Invite Event Organizers or Gate Staff scoped strictly to attendance verification."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[#D4D0CD] hover:text-white hover:bg-white/10"
                aria-label={locale === "ar" ? "إغلاق" : "Close"}
              >
                <X className="w-4 h-4" />
              </button>
            </CardHeader>

            <CardContent className="space-y-5 pt-5">
              {error && <Alert variant="danger">{error}</Alert>}
              {successMsg && <Alert variant="success">{successMsg}</Alert>}

              {teamLimit && teamLimit.maxLimit > 0 && (
                <div className="flex items-center justify-between rounded-xl bg-[#252322] px-4 py-2.5 text-xs border border-[#5A5759]/30">
                  <span className="text-[#D4D0CD]">
                    {locale === "ar" ? "السعة المتاحة لفريق العمل ضمن باقتك:" : "Plan team seat allowance:"}
                  </span>
                  <span className="font-bold text-[#BC9368]" dir="ltr">
                    {teamLimit.currentCount} / {teamLimit.maxLimit}
                  </span>
                </div>
              )}

              {canManageTeam ? (
                <form
                  onSubmit={handleAddMember}
                  className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30 space-y-3"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#D5B490]">
                    <UserPlus className="w-4 h-4 text-[#BC9368]" />
                    <span>{locale === "ar" ? "إضافة حساب فريق جديد" : "Create Team Member Account"}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      required
                      value={form.fullName}
                      onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                      placeholder={locale === "ar" ? "الاسم الكامل" : "Full Name"}
                      className="h-9 text-xs"
                    />
                    <Input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="staff@example.com"
                      dir="ltr"
                      className="h-9 text-xs"
                    />
                    <Input
                      required
                      type="password"
                      minLength={8}
                      value={form.password}
                      onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                      placeholder={locale === "ar" ? "كلمة مرور (8 أحرف فأكثر)" : "Password (8+ chars)"}
                      dir="ltr"
                      className="h-9 text-xs"
                    />
                    <Select
                      value={form.role}
                      onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as "ORGANIZER" | "STAFF" }))}
                      className="h-9 text-xs"
                    >
                      <option value="STAFF">{ROLE_LABELS[locale].STAFF}</option>
                      <option value="ORGANIZER">{ROLE_LABELS[locale].ORGANIZER}</option>
                    </Select>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" size="sm" variant="primary" disabled={isMutating} className="text-xs">
                      <UserPlus className="w-3.5 h-3.5 me-1.5" />
                      {isMutating
                        ? locale === "ar"
                          ? "جاري الحفظ..."
                          : "Saving..."
                        : locale === "ar"
                        ? "إنشاء وإسناد الصلاحية"
                        : "Add Team Member"}
                    </Button>
                  </div>
                </form>
              ) : (
                <Alert variant="info">
                  {locale === "ar"
                    ? "يمكنك عرض أعضاء الفريق فقط؛ تعديل الصلاحيات أو إضافة أعضاء متاح لمالك الحساب (OWNER)."
                    : "View only: only the workspace OWNER can add or change team roles."}
                </Alert>
              )}

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[#D4D0CD]">
                  {locale === "ar" ? `الأعضاء الحاليون (${members.length})` : `Current Members (${members.length})`}
                </h4>

                {isLoading ? (
                  <div className="py-6 text-center text-xs text-[#D4D0CD]">
                    {locale === "ar" ? "جاري تحميل الفريق..." : "Loading team..."}
                  </div>
                ) : members.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#ABA49D]">
                    {locale === "ar" ? "لا يوجد أعضاء مسجلون بعد." : "No team members yet."}
                  </div>
                ) : (
                  <div className="divide-y divide-[#5A5759]/20 rounded-xl border border-[#5A5759]/30 bg-[#252322]">
                    {members.map((member) => (
                      <div
                        key={member.id}
                        className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-white">{member.fullName}</div>
                          <div className="text-[11px] text-[#D4D0CD]" dir="ltr">
                            {member.email}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {canManageTeam ? (
                            <Select
                              value={member.role}
                              disabled={isMutating}
                              onChange={(e) =>
                                handleRoleChange(member.userId, e.target.value as "OWNER" | "ORGANIZER" | "STAFF")
                              }
                              className="h-8 text-xs min-w-[165px]"
                            >
                              <option value="OWNER">{ROLE_LABELS[locale].OWNER}</option>
                              <option value="ORGANIZER">{ROLE_LABELS[locale].ORGANIZER}</option>
                              <option value="STAFF">{ROLE_LABELS[locale].STAFF}</option>
                            </Select>
                          ) : (
                            <Badge variant="gold">{ROLE_LABELS[locale][member.role]}</Badge>
                          )}

                          {canManageTeam && (
                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              disabled={isMutating}
                              onClick={() => handleRemoveMember(member.userId)}
                              className="h-8 px-2"
                              title={locale === "ar" ? "إزالة من الفريق" : "Remove member"}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
