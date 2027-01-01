"use client";

import React, { useState, useMemo } from "react";
import {
  Lock,
  Plus,
  Trash2,
  Check,
  X,
  Download,
  FileText,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  List,
  GitBranch,
  Send,
} from "lucide-react";
import {
  FAMILY_BRANCHES,
  computeScalableFamilyTreeLayout,
  renderFamilyTreePosterCanvas,
  buildTreePdfBlob,
  type FamilyBranchKey,
  type FamilyMember,
  type FamilyJoinRequest,
} from "./familyTreeModel";

export interface LittleSafariFamilyTreeProps {
  babyName: string;
  familyName: string;
  dateLabel?: string;
  isAr: boolean;
  isPreview?: boolean;
  members: FamilyMember[];
  pendingRequests: FamilyJoinRequest[];
  onAddMember: (m: Omit<FamilyMember, "id">) => void;
  onDeleteMember: (id: string) => void;
  onToggleExportMember: (id: string) => void;
  onSubmitRequest: (req: { firstName: string; relationLabel: string; note?: string }) => Promise<{ persisted: boolean }>;
  onApproveRequest: (id: string, branch: FamilyBranchKey) => void;
  onRejectRequest: (id: string) => void;
}

export function LittleSafariFamilyTree({
  babyName,
  familyName,
  dateLabel,
  isAr,
  isPreview = true,
  members,
  pendingRequests,
  onAddMember,
  onDeleteMember,
  onToggleExportMember,
  onSubmitRequest,
  onApproveRequest,
  onRejectRequest,
}: LittleSafariFamilyTreeProps) {
  const [role, setRole] = useState<"guest" | "parent">("guest");
  const [viewMode, setViewMode] = useState<"tree" | "list">("tree");
  const [zoom, setZoom] = useState(1);

  // Guest request form (NEVER auto-adds to the tree!)
  const [reqName, setReqName] = useState("");
  const [reqRel, setReqRel] = useState("");
  const [reqNote, setReqNote] = useState("");
  const [reqMsg, setReqMsg] = useState<string | null>(null);

  // Parent manual add form
  const [addName, setAddName] = useState("");
  const [addRel, setAddRel] = useState("");
  const [addBranch, setAddBranch] = useState<FamilyBranchKey>("parents");
  const [approveBranchMap, setApproveBranchMap] = useState<Record<string, FamilyBranchKey>>({});

  const approvedMembers = useMemo(() => members.filter((m) => m.approved), [members]);
  const layout = useMemo(
    () =>
      computeScalableFamilyTreeLayout(approvedMembers, {
        width: 820,
        isAr,
        includeFriends: true,
      }),
    [approvedMembers, isAr]
  );

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqName.trim() || !reqRel.trim()) return;
    const res = await onSubmitRequest({
      firstName: reqName.trim(),
      relationLabel: reqRel.trim(),
      note: reqNote.trim() || undefined,
    });
    setReqName("");
    setReqRel("");
    setReqNote("");
    setReqMsg(
      res.persisted
        ? isAr ? "وصل طلبك إلى الوالدين للمراجعة والموافقة قبل إظهاره." : "Request sent for parent approval."
        : isAr
          ? "أُضيف طلبك إلى قائمة المراجعة (معاينة محلية — لن يظهر في الشجرة قبل موافقة الوالدين؛ الحفظ السحابي يتطلب جدول family_tree في PostgreSQL)."
          : "Added to pending approval queue (local preview — hidden until approved by parents)."
    );
  };

  const handleParentAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim()) return;
    const branchMeta = FAMILY_BRANCHES.find((b) => b.key === addBranch) ?? FAMILY_BRANCHES[0]!;
    onAddMember({
      firstName: addName.trim(),
      relationLabelAr: addRel.trim() || branchMeta.ar,
      relationLabelEn: addRel.trim() || branchMeta.en,
      branch: addBranch,
      approved: true,
      includeInExport: true,
    });
    setAddName("");
    setAddRel("");
  };

  const handleExport = (format: "portrait-png" | "landscape-png" | "pdf") => {
    const out = document.createElement("canvas");
    renderFamilyTreePosterCanvas(out, {
      babyName,
      familyName,
      dateLabel,
      members,
      orientation: format === "landscape-png" ? "landscape" : "portrait",
      isAr,
    });
    if (format === "pdf") {
      const pdfBlob = buildTreePdfBlob(out);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `roots-of-love-tree-${babyName || "family"}.pdf`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } else {
      const link = document.createElement("a");
      link.download =
        format === "landscape-png"
          ? "roots-of-love-tree-1920x1080.png"
          : "roots-of-love-tree-1080x1920.png";
      link.href = out.toDataURL("image/png");
      link.click();
    }
  };

  return (
    <section
      data-testid="ls-family-tree"
      className="rounded-[28px] border border-[#87966C]/35 bg-[#F8F3E7] text-[#244D38] overflow-hidden shadow-xl"
    >
      <div className="p-5 sm:p-7 border-b border-[#87966C]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/60">
        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#BD7047] uppercase">
            {isAr ? "الميزة الحصرية · THE INTERACTIVE FAMILY TREE" : "THE INTERACTIVE FAMILY TREE"}
          </p>
          <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#244D38]">
            {isAr ? "شجرة العائلة التفاعلية" : "Roots of Love Family Tree"}
          </h3>
          <p className="mt-1 text-xs text-[#66452F]/80">
            {isAr
              ? "خاصة بالوالدين افتراضياً — لا يُضاف أي اسم دون موافقة صاحب الدعوة، ويبقى فرع أصدقاء العائلة مستقلاً."
              : "Private to parents by default — no guest is added without approval, and Family Friends stay separate."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="ls-tree-role-guest"
            onClick={() => setRole("guest")}
            className={`px-3.5 py-2 rounded-full text-xs font-bold border ${
              role === "guest" ? "bg-[#244D38] text-[#F8F3E7] border-[#244D38]" : "border-[#244D38]/30 text-[#244D38]"
            }`}
          >
            {isAr ? "طلب انضمام ضيف" : "Guest Request"}
          </button>
          {isPreview && (
            <button
              type="button"
              data-testid="ls-tree-role-parent"
              onClick={() => setRole("parent")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border ${
                role === "parent" ? "bg-[#BD7047] text-white border-[#BD7047]" : "border-[#BD7047] text-[#BD7047]"
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              {isAr ? "إدارة الوالدين" : "Parents Admin"}
              {pendingRequests.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/80 text-[#66452F] text-[10px]">
                  {pendingRequests.length}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {role === "guest" ? (
        <div className="p-6 sm:p-8 max-w-xl mx-auto space-y-4 text-xs">
          <div className="rounded-2xl border border-[#87966C]/35 bg-white p-4 flex items-start gap-2.5 text-[#66452F]">
            <Lock className="w-4 h-4 text-[#244D38] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isAr
                ? "لحماية خصوصية العائلة، لا تُعرض أسماء الأقارب للضيوف تلقائياً. يمكنك إرسال طلب لإضافة اسمك ليراجعه الوالدان."
                : "To protect family privacy, relatives' names are hidden from guests by default. Submit a request for parent review."}
            </p>
          </div>
          <form onSubmit={handleRequestSubmit} className="space-y-3 bg-white border border-[#87966C]/30 rounded-2xl p-5">
            <input required type="text" data-testid="ls-tree-req-name" value={reqName} onChange={(e) => setReqName(e.target.value)} placeholder={isAr ? "الاسم الأول" : "First Name"} className="w-full rounded-xl border border-[#87966C]/35 px-3.5 py-2.5 text-sm" />
            <input required type="text" data-testid="ls-tree-req-rel" value={reqRel} onChange={(e) => setReqRel(e.target.value)} placeholder={isAr ? "صلة القرابة بالمولود (أو صديق العائلة)" : "Relationship (or Family Friend)"} className="w-full rounded-xl border border-[#87966C]/35 px-3.5 py-2.5 text-sm" />
            <textarea rows={2} value={reqNote} onChange={(e) => setReqNote(e.target.value)} placeholder={isAr ? "رسالة قصيرة اختيارية..." : "Optional short note..."} className="w-full rounded-xl border border-[#87966C]/35 px-3.5 py-2" />
            <button type="submit" data-testid="ls-tree-req-submit" className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#244D38] py-3 text-sm font-bold text-[#F8F3E7]">
              <Send className="w-4 h-4" /> {isAr ? "إرسال طلب الانضمام (مستقل عن RSVP)" : "Send Join Request"}
            </button>
            {reqMsg && (
              <p data-testid="ls-tree-req-msg" className="rounded-xl border border-[#87966C]/40 bg-[#87966C]/15 p-3 text-[#244D38] font-semibold">
                {reqMsg}
              </p>
            )}
          </form>
        </div>
      ) : (
        <div className="p-5 sm:p-7 space-y-5">
          {/* Pending Approvals */}
          {pendingRequests.length > 0 && (
            <div data-testid="ls-pending-requests" className="rounded-2xl border border-[#BD7047]/40 bg-[#BD7047]/10 p-4 space-y-2.5 text-xs">
              <h4 className="font-bold text-[#66452F]">{isAr ? `طلبات بانتظار موافقتك (${pendingRequests.length})` : `Pending Approvals (${pendingRequests.length})`}</h4>
              {pendingRequests.map((req) => (
                <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl border px-3 py-2">
                  <div>
                    <b className="text-[#244D38]">{req.firstName}</b> — <span className="text-[#66452F]">{req.relationLabel}</span>
                    {req.note && <p className="text-[11px] text-[#66452F]/75">{req.note}</p>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={approveBranchMap[req.id] || "extended"}
                      onChange={(e) => setApproveBranchMap((p) => ({ ...p, [req.id]: e.target.value as FamilyBranchKey }))}
                      className="rounded-lg border px-2 py-1 text-[11px]"
                    >
                      {FAMILY_BRANCHES.map((b) => (
                        <option key={b.key} value={b.key}>{isAr ? b.ar : b.en}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      data-testid={`ls-approve-${req.id}`}
                      onClick={() => onApproveRequest(req.id, approveBranchMap[req.id] || "extended")}
                      className="p-1.5 rounded-full bg-[#244D38] text-white"
                      aria-label="Approve"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectRequest(req.id)}
                      className="p-1.5 rounded-full bg-rose-100 text-rose-700"
                      aria-label="Reject"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Member Manually */}
          <form onSubmit={handleParentAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
            <input required type="text" placeholder={isAr ? "الاسم الأول" : "First name"} value={addName} onChange={(e) => setAddName(e.target.value)} className="rounded-xl border border-[#87966C]/35 bg-white px-3 py-2" />
            <input type="text" placeholder={isAr ? "صلة القرابة" : "Relationship"} value={addRel} onChange={(e) => setAddRel(e.target.value)} className="rounded-xl border border-[#87966C]/35 bg-white px-3 py-2" />
            <select value={addBranch} onChange={(e) => setAddBranch(e.target.value as FamilyBranchKey)} className="rounded-xl border border-[#87966C]/35 bg-white px-3 py-2">
              {FAMILY_BRANCHES.map((b) => <option key={b.key} value={b.key}>{isAr ? b.ar : b.en}</option>)}
            </select>
            <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-full bg-[#244D38] text-[#F8F3E7] font-bold px-4 py-2">
              <Plus className="w-3.5 h-3.5" /> {isAr ? "إضافة للشجرة" : "Add Member"}
            </button>
          </form>

          {/* View Controls & Exports */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setViewMode("tree")} className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border font-semibold ${viewMode === "tree" ? "bg-[#244D38] text-white" : "bg-white"}`}><GitBranch className="w-3.5 h-3.5" /> {isAr ? "عرض الشجرة" : "Tree"}</button>
              <button type="button" onClick={() => setViewMode("list")} className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border font-semibold ${viewMode === "list" ? "bg-[#244D38] text-white" : "bg-white"}`}><List className="w-3.5 h-3.5" /> {isAr ? "قائمة نصية" : "List"}</button>
              {viewMode === "tree" && (
                <>
                  <button type="button" onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))} className="p-1.5 rounded-full border bg-white" aria-label="Zoom in"><ZoomIn className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))} className="p-1.5 rounded-full border bg-white" aria-label="Zoom out"><ZoomOut className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => setZoom(1)} className="p-1.5 rounded-full border bg-white" aria-label="Reset zoom"><RotateCcw className="w-3.5 h-3.5" /></button>
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" data-testid="ls-export-tree-portrait" onClick={() => handleExport("portrait-png")} className="inline-flex items-center gap-1 rounded-full bg-[#244D38] text-[#F8F3E7] px-3.5 py-1.5 font-bold"><Download className="w-3.5 h-3.5" /> PNG عمودي</button>
              <button type="button" data-testid="ls-export-tree-landscape" onClick={() => handleExport("landscape-png")} className="inline-flex items-center gap-1 rounded-full bg-[#87966C] text-white px-3.5 py-1.5 font-bold"><Download className="w-3.5 h-3.5" /> PNG أفقي</button>
              <button type="button" data-testid="ls-export-tree-pdf" onClick={() => handleExport("pdf")} className="inline-flex items-center gap-1 rounded-full border border-[#66452F]/40 bg-white text-[#66452F] px-3.5 py-1.5 font-bold"><FileText className="w-3.5 h-3.5" /> PDF</button>
            </div>
          </div>

          {viewMode === "tree" ? (
            <div className="rounded-2xl border border-[#87966C]/30 bg-white p-4 overflow-auto max-h-[520px]">
              <svg
                viewBox={`0 0 ${layout.totalWidth} ${layout.totalHeight}`}
                style={{ width: `${Math.round(zoom * 100)}%`, minWidth: "600px" }}
                className="mx-auto block"
              >
                {/* Root baby badge */}
                <rect x={layout.totalWidth / 2 - 110} y="42" width="220" height="66" rx="33" fill="#244D38" />
                <text x={layout.totalWidth / 2} y="74" textAnchor="middle" fill="#F8F3E7" fontSize="22" fontWeight="700">{babyName}</text>
                <text x={layout.totalWidth / 2} y="96" textAnchor="middle" fill="#D7BE95" fontSize="12">{familyName}</text>

                {layout.branchHeaders.map((h) => (
                  <g key={h.branch}>
                    <line x1={layout.totalWidth * 0.14} y1={h.y + 6} x2={layout.totalWidth * 0.86} y2={h.y + 6} stroke={h.branch === "friends" ? "#BD7047" : "#87966C"} strokeOpacity="0.45" />
                    <rect x={h.x - 105} y={h.y - 12} width="210" height="28" fill="#FFFFFF" />
                    <text x={h.x} y={h.y + 8} textAnchor="middle" fill={h.branch === "friends" ? "#BD7047" : "#244D38"} fontSize="14" fontWeight="700">{h.label}</text>
                  </g>
                ))}

                {layout.nodes.map((n) => (
                  <g key={n.member.id}>
                    <rect
                      x={n.x}
                      y={n.y}
                      width={n.w}
                      height={n.h}
                      rx="12"
                      fill={n.member.branch === "friends" ? "#FFF7EF" : "#F8F3E7"}
                      stroke={n.member.includeInExport ? (n.member.branch === "friends" ? "#BD7047" : "#87966C") : "#CBD5E1"}
                      strokeWidth="1.6"
                    />
                    <text x={n.x + n.w / 2} y={n.y + 23} textAnchor="middle" fill="#244D38" fontSize="13" fontWeight="700">{n.member.firstName.slice(0, 14)}</text>
                    <text x={n.x + n.w / 2} y={n.y + 41} textAnchor="middle" fill="#66452F" fontSize="10">{(isAr ? n.member.relationLabelAr : n.member.relationLabelEn).slice(0, 18)}</text>
                  </g>
                ))}
              </svg>
            </div>
          ) : (
            <div className="space-y-2 max-h-[380px] overflow-y-auto text-xs">
              {approvedMembers.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 bg-white rounded-xl border border-[#87966C]/25 px-3.5 py-2">
                  <div>
                    <b className="text-[#244D38]">{m.firstName}</b>{" "}
                    <span className="text-[#66452F]">— {isAr ? m.relationLabelAr : m.relationLabelEn}</span>
                    {m.branch === "friends" && (
                      <span className="ms-2 px-2 py-0.5 rounded-full bg-[#BD7047]/15 text-[#BD7047] text-[10px] font-bold">{isAr ? "صديق عائلة" : "Friend"}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1 cursor-pointer text-[11px]">
                      <input type="checkbox" checked={m.includeInExport} onChange={() => onToggleExportMember(m.id)} />
                      {isAr ? "تصدير" : "Export"}
                    </label>
                    <button type="button" onClick={() => onDeleteMember(m.id)} className="text-rose-700 p-1" aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
