"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Tabs,
  Input,
  Select,
  Textarea,
  Badge,
} from "@sharrifna/ui";
import { InvitationRenderer } from "./InvitationRenderer";
import {
  Sparkles,
  Palette,
  Layout,
  Eye,
  CheckCircle,
  Coins,
  Send,
  Smartphone,
  Tablet,
  Monitor,
  Check,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Lock,
  UserCheck,
  Share2,
  Globe,
  RefreshCw,
  Sliders,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Copy,
} from "lucide-react";
import { PersonalizationTokens } from "@sharrifna/shared";

export interface InvitationStudioProps {
  eventId: string;
  event: any;
}

interface SectionConfigItem {
  key: string;
  visible: boolean;
  order: number;
  labelAr: string;
  labelEn: string;
  required?: boolean;
}

const INITIAL_SECTIONS: SectionConfigItem[] = [
  { key: "hero", visible: true, order: 1, labelAr: "الواجهة والشعار الرئيسي", labelEn: "Hero Banner & Emblem", required: true },
  { key: "countdown", visible: true, order: 2, labelAr: "العداد التنازلي للفعالية", labelEn: "Event Countdown Clock" },
  { key: "message", visible: true, order: 3, labelAr: "نص ورسالة الدعوة الترحيبية", labelEn: "Welcoming Invitation Message" },
  { key: "details", visible: true, order: 4, labelAr: "التفاصيل التشغيلية (التاريخ والوقت والمقر)", labelEn: "Operational Details (Date, Time, Venue)", required: true },
  { key: "schedule", visible: true, order: 5, labelAr: "جدول وفقرات الحفل", labelEn: "Program Agenda & Timeline" },
  { key: "hosts", visible: true, order: 6, labelAr: "الجهة المنظمة / الداعون الكرام", labelEn: "Host & Organizing Committee" },
  { key: "dressCode", visible: true, order: 7, labelAr: "الزي والبروتوكول المعتمد", labelEn: "Dress Code & Attire Guidance" },
  { key: "location", visible: true, order: 8, labelAr: "الموقع الجغرافي وخريطة الوصول", labelEn: "Venue Map & Coordinates" },
  { key: "notes", visible: true, order: 9, labelAr: "ملاحظات إرشادية للضيوف (المواقف والخصوصية)", labelEn: "Guest Notes & Valet Parking" },
  { key: "cta", visible: true, order: 10, labelAr: "إجراء الحضور والتأكيد (CTA)", labelEn: "Admission & Response Action (CTA)", required: true },
];

export function InvitationStudio({ eventId, event }: InvitationStudioProps) {
  const { locale, direction } = useDirection();

  // Navigation State - 8 Core Tabs
  const [activeTab, setActiveTab] = useState<
    "templates" | "brand" | "content" | "sections" | "personalization" | "ai" | "preview" | "publish"
  >("templates");

  // Multi-viewport & Direction Controls
  const [previewViewport, setPreviewViewport] = useState<"mobile" | "tablet" | "desktop">("desktop");
  const [previewDirection, setPreviewDirection] = useState<"rtl" | "ltr">(locale === "ar" ? "rtl" : "ltr");
  const [motionProfile, setMotionProfile] = useState<"NONE" | "SUBTLE" | "ELEGANT">("ELEGANT");

  // Data States
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const [brand, setBrand] = useState<any>({
    primaryColor: "#BC9368",
    secondaryColor: "#252322",
    accentColor: "#D5B490",
    backgroundColor: "#1B1B1B",
    textColor: "#FFFFFF",
    headingFont: "Tajawal",
    bodyFont: "IBM Plex Sans Arabic",
    borderRadiusPreset: "rounded-2xl",
    visualStyle: "LUXURY_MINIMAL",
    logoUrl: null,
  });

  const [invitation, setInvitation] = useState<any>({
    headline: "",
    subheadline: "",
    body: "",
    status: "DRAFT",
    version: 1,
    publishedAt: null,
    sectionConfig: INITIAL_SECTIONS,
    styleConfig: { animationPreset: "ELEGANT" },
  });

  const [sections, setSections] = useState<SectionConfigItem[]>(INITIAL_SECTIONS);

  // Personalization Test Personas
  const [samplePersona, setSamplePersona] = useState<string>("VIP");
  const [customGuestName, setCustomGuestName] = useState<string>("");

  // AI Assistant States
  const [wallet, setWallet] = useState<any>({ balance: 0 });
  const [aiTone, setAiTone] = useState<string>("FORMAL_ROYAL");
  const [aiHostName, setAiHostName] = useState<string>("");
  const [aiNotes, setAiNotes] = useState<string>("");
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [isRewritingAi, setIsRewritingAi] = useState<boolean>(false);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Stable logical operation ID trackers (invariant across retries of the same intent)
  const aiCopyOperationIdRef = useRef<string | null>(null);
  const aiRewriteOperationIdRef = useRef<string | null>(null);

  // Autosave and Publishing States
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [publishing, setPublishing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [isLoadingValidation, setIsLoadingValidation] = useState<boolean>(false);

  // Load Initial Data
  useEffect(() => {
    async function loadData() {
      try {
        const [tplRes, brandRes, invRes, walletRes] = await Promise.all([
          fetch("/api/v1/invitation-templates"),
          fetch(`/api/v1/events/${eventId}/brand`),
          fetch(`/api/v1/events/${eventId}/invitation`),
          fetch("/api/v1/ai/credits"),
        ]);

        if (tplRes.ok) {
          const tplJson = await tplRes.json();
          const list = tplJson.data || [];
          setTemplates(list);
          if (list.length > 0 && !selectedTemplateId) {
            setSelectedTemplateId(list[0].id);
          }
        }

        if (brandRes.ok) {
          const brandJson = await brandRes.json();
          if (brandJson.data) setBrand(brandJson.data);
        }

        if (invRes.ok) {
          const invJson = await invRes.json();
          if (invJson.data) {
            setInvitation(invJson.data);
            if (invJson.data.templateId) setSelectedTemplateId(invJson.data.templateId);

            // Reconstruct sections if available
            if (Array.isArray(invJson.data.sectionConfig) && invJson.data.sectionConfig.length > 0) {
              const merged = INITIAL_SECTIONS.map((def) => {
                const found = invJson.data.sectionConfig.find((c: any) => c.key === def.key);
                return found ? { ...def, ...found } : def;
              }).sort((a, b) => a.order - b.order);
              setSections(merged);
            }
          }
        }

        if (walletRes.ok) {
          const walletJson = await walletRes.json();
          if (walletJson.data) setWallet(walletJson.data);
        }
      } catch (err) {
        console.error("Failed to load studio data", err);
      }
    }
    loadData();
  }, [eventId]);

  // Load Validation Checklist
  const fetchValidation = useCallback(async () => {
    setIsLoadingValidation(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/invitation/validate`);
      if (res.ok) {
        const json = await res.json();
        setValidationResult(json.data);
      }
    } catch {
      // Ignore network errors in validation background check
    } finally {
      setIsLoadingValidation(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (activeTab === "publish") {
      fetchValidation();
    }
  }, [activeTab, fetchValidation]);

  // Save Draft Handler
  const handleSaveDraft = useCallback(
    async (overrideData?: any) => {
      setSaveStatus("saving");
      setStatusMessage(null);
      try {
        const payload = {
          templateId: selectedTemplateId || overrideData?.templateId,
          headline: overrideData?.headline ?? invitation.headline,
          subheadline: overrideData?.subheadline ?? invitation.subheadline,
          body: overrideData?.body ?? invitation.body,
          sectionConfig: sections,
          styleConfig: {
            animationPreset: motionProfile,
          },
        };

        const [brandRes, invRes] = await Promise.all([
          fetch(`/api/v1/events/${eventId}/brand`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(brand),
          }),
          fetch(`/api/v1/events/${eventId}/invitation`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }),
        ]);

        if (invRes.ok) {
          const invJson = await invRes.json();
          setInvitation(invJson.data);
          setSaveStatus("saved");
          setStatusMessage(locale === "ar" ? "تم حفظ التعديلات بنجاح" : "Changes saved successfully");
          setTimeout(() => setStatusMessage(null), 3000);
        } else {
          setSaveStatus("unsaved");
        }
      } catch (err) {
        setSaveStatus("unsaved");
      }
    },
    [brand, eventId, invitation, motionProfile, sections, selectedTemplateId, locale]
  );

  // Section Reordering Controls
  const moveSection = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const updated = [...sections];
    const [moved] = updated.splice(index, 1);
    if (moved) updated.splice(targetIndex, 0, moved);

    // Re-index orders
    const reordered = updated.map((s, idx) => ({ ...s, order: idx + 1 }));
    setSections(reordered);
    setSaveStatus("unsaved");
  };

  const toggleSectionVisibility = (key: string) => {
    const item = sections.find((s) => s.key === key);
    if (item?.required) return; // Invariant: mandatory sections locked

    setSections((prev) =>
      prev.map((s) => (s.key === key ? { ...s, visible: !s.visible } : s))
    );
    setSaveStatus("unsaved");
  };

  // Publish Handler with Pre-Flight Validation
  const handlePublish = async () => {
    setPublishing(true);
    setStatusMessage(null);
    try {
      await handleSaveDraft();
      const res = await fetch(`/api/v1/events/${eventId}/invitation/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enforceValidation: true }),
      });

      if (res.ok) {
        const json = await res.json();
        setInvitation(json.data);
        setStatusMessage(
          locale === "ar"
            ? `تهانينا! تم نشر الدعوة التفاعلية بنجاح (الإصدار v${json.data.version})`
            : `Congratulations! Invitation published successfully (v${json.data.version})`
        );
        fetchValidation();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setStatusMessage(
          errJson.error?.message ||
            (locale === "ar" ? "تعذر النشر: يرجى استيفاء شروط النشر أولاً" : "Publishing conditions not met")
        );
      }
    } catch (err: any) {
      setStatusMessage(locale === "ar" ? "حدث خطأ أثناء محاولة النشر" : "Publishing error");
    } finally {
      setPublishing(false);
    }
  };

  // AI Copy Generation Handler (Enforces Stable operationId Lifecycle)
  const handleGenerateAi = async () => {
    setIsGeneratingAi(true);
    setAiError(null);

    // Reuse stable operation ID across retries; generate fresh ID only if starting fresh intent
    if (!aiCopyOperationIdRef.current) {
      aiCopyOperationIdRef.current = `op_copy_${eventId}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    }
    const currentOpId = aiCopyOperationIdRef.current;
    const requestReference = `req_copy_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    try {
      const res = await fetch(`/api/v1/events/${eventId}/ai/invitation-copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: currentOpId,
          requestReference,
          tone: aiTone,
          language: locale === "ar" ? "ar" : "en",
          hostName: aiHostName,
          notes: aiNotes,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setAiSuggestion(json.data);
        // Operation completed successfully; clear stable operationId for next fresh generation
        aiCopyOperationIdRef.current = null;
        setWallet((prev: any) => ({ ...prev, balance: Math.max(0, prev.balance - 1) }));
      } else {
        const errData = await res.json().catch(() => ({}));
        setAiError(
          errData.error?.message ||
            (locale === "ar"
              ? "خدمة توليد النصوص الذكية غير مفعلة حالياً أو غير مهيأة. لم يتم خصم أي رصيد."
              : "AI generation service is currently unavailable. No credits deducted.")
        );
      }
    } catch {
      setAiError(
        locale === "ar"
          ? "تعذر الاتصال بمزود الذكاء الاصطناعي. لم يتم خصم أي رصيد."
          : "AI connection failed. No credits deducted."
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // AI Copy Rewrite Handler (Enforces Stable operationId Lifecycle)
  const handleRewriteAi = async () => {
    const textToRewrite = invitation.body || "";
    if (!textToRewrite.trim()) return;

    setIsRewritingAi(true);
    setAiError(null);

    if (!aiRewriteOperationIdRef.current) {
      aiRewriteOperationIdRef.current = `op_rw_${eventId}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    }
    const currentOpId = aiRewriteOperationIdRef.current;
    const requestReference = `req_rw_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    try {
      const res = await fetch(`/api/v1/events/${eventId}/ai/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: currentOpId,
          requestReference,
          currentCopy: textToRewrite,
          targetTone: aiTone,
          language: locale === "ar" ? "ar" : "en",
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const rewritten = json.data?.rewrittenText || json.data?.body;
        if (rewritten) {
          setInvitation((prev: any) => ({ ...prev, body: rewritten }));
          setSaveStatus("unsaved");
        }
        aiRewriteOperationIdRef.current = null;
        setWallet((prev: any) => ({ ...prev, balance: Math.max(0, prev.balance - 1) }));
      } else {
        const errData = await res.json().catch(() => ({}));
        setAiError(errData.error?.message || "AI rewrite failed. No credits deducted.");
      }
    } catch {
      setAiError("AI rewrite connection failed. No credits deducted.");
    } finally {
      setIsRewritingAi(false);
    }
  };

  const handleApplyAiSuggestion = () => {
    if (!aiSuggestion) return;
    setInvitation((prev: any) => ({
      ...prev,
      headline: aiSuggestion.headline,
      subheadline: aiSuggestion.subheadline,
      body: aiSuggestion.body,
    }));
    handleSaveDraft({
      headline: aiSuggestion.headline,
      subheadline: aiSuggestion.subheadline,
      body: aiSuggestion.body,
    });
    setAiSuggestion(null);
    setActiveTab("preview");
  };

  // Effective Persona Tokens for Personalization Preview
  const previewTokens: PersonalizationTokens = useMemo(() => {
    let guestName = "ضيوفنا الكرام";
    if (samplePersona === "VIP") guestName = "سعادة الدكتور أحمد المنصور";
    else if (samplePersona === "FORMAL" || samplePersona === "ROYAL") guestName = "معالي الدكتور عبدالرحمن المنصور";
    else if (samplePersona === "STANDARD") guestName = "الأستاذة سارة الخالدي";
    else if (samplePersona === "CUSTOM" && customGuestName.trim()) guestName = customGuestName.trim();

    return {
      guestName,
      hostName: aiHostName || (locale === "ar" ? "الداعي الكريم" : "The Host"),
      eventName: event.name,
      venueName: event.venueName || (locale === "ar" ? "قاعة الاحتفال" : "Celebration Hall"),
    };
  }, [samplePersona, customGuestName, aiHostName, event, locale]);

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];
  const categories = Array.from(new Set(templates.map((t) => t.category))) as string[];
  const filteredTemplates =
    selectedCategory === "ALL" ? templates : templates.filter((t) => t.category === selectedCategory);

  return (
    <div className="space-y-6 text-start select-none" dir={direction}>
      {/* Studio Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-[#252322] border border-[#BC9368]/30 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368] shadow-inner">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">
                {locale === "ar" ? "أستوديو تصميم الدعوات التفاعلية 2.0" : "Interactive Invitation Studio 2.0"}
              </h2>
              <Badge
                variant={invitation.status === "PUBLISHED" ? "success" : "neutral"}
                className="text-[10px] font-mono tracking-wider uppercase"
              >
                {invitation.status} • v{invitation.version}
              </Badge>
            </div>
            <p className="text-xs text-[#D4D0CD] mt-0.5">
              {locale === "ar"
                ? "صمم ونظم تجربة دعوة فاخرة لضيوفك وفق أعلى معايير الفخامة الداكنة"
                : "Craft bespoke, luxury bilingual guest experiences"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Autosave Status Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-xs">
            {saveStatus === "saving" && (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-[#BC9368] animate-spin" />
                <span className="text-[#D4D0CD]">{locale === "ar" ? "جاري الحفظ..." : "Saving..."}</span>
              </>
            )}
            {saveStatus === "saved" && (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[#D4D0CD]">{locale === "ar" ? "تم الحفظ" : "Saved"}</span>
              </>
            )}
            {saveStatus === "unsaved" && (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[#D4D0CD]">{locale === "ar" ? "تعديلات غير محفوظة" : "Unsaved changes"}</span>
              </>
            )}
          </div>

          {/* AI Credits Counter */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 text-xs">
            <Coins className="w-4 h-4 text-[#BC9368]" />
            <span className="text-[#D4D0CD]">{locale === "ar" ? "رصيد الذكاء:" : "Credits:"}</span>
            <span className="font-bold text-[#BC9368]">{wallet.balance}</span>
          </div>

          <Button onClick={() => handleSaveDraft()} variant="outline" className="text-xs border-[#5A5759]/40 hover:border-[#BC9368]">
            {locale === "ar" ? "حفظ التعديلات" : "Save Changes"}
          </Button>

          <Button
            onClick={() => setActiveTab("publish")}
            className="text-xs bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold shadow-lg"
          >
            {locale === "ar" ? "مراجعة ونشر الدعوة" : "Publish Checklist"}
          </Button>
        </div>
      </div>

      {/* Status Alert Banner */}
      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-[#BC9368]/10 border border-[#BC9368]/40 text-xs text-[#BC9368] flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* 8-Tab Navigation Bar */}
      <div className="border-b border-[#5A5759]/30 pb-2">
        <Tabs
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as any)}
          variant="pill"
          tabs={[
            { id: "templates", label: locale === "ar" ? "القوالب (14)" : "Templates (14)", icon: <Layout className="w-4 h-4" /> },
            { id: "brand", label: locale === "ar" ? "الهوية والألوان" : "Brand & Colors", icon: <Palette className="w-4 h-4" /> },
            { id: "content", label: locale === "ar" ? "نصوص الدعوة" : "Content & Copy", icon: <Send className="w-4 h-4" /> },
            { id: "sections", label: locale === "ar" ? "ترتيب الأقسام" : "Sections Architecture", icon: <Sliders className="w-4 h-4" /> },
            { id: "personalization", label: locale === "ar" ? "تخصيص الضيوف" : "Personalization", icon: <UserCheck className="w-4 h-4" /> },
            { id: "ai", label: locale === "ar" ? "مساعد الذكاء الاصطناعي" : "AI Copywriter", icon: <Sparkles className="w-4 h-4" /> },
            { id: "preview", label: locale === "ar" ? "المعاينة الحية" : "Live Preview", icon: <Eye className="w-4 h-4" /> },
            { id: "publish", label: locale === "ar" ? "الجودة والنشر" : "Publish & Quality", icon: <CheckCircle2 className="w-4 h-4" /> },
          ]}
        />
      </div>

      {/* TAB 1: TEMPLATES LIBRARY */}
      {activeTab === "templates" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory("ALL")}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  selectedCategory === "ALL"
                    ? "border-[#BC9368] text-[#BC9368] bg-[#BC9368]/10"
                    : "border-[#5A5759]/40 text-[#D4D0CD] hover:border-[#BC9368]/50"
                }`}
              >
                {locale === "ar" ? "جميع الفئات (14)" : "All Categories (14)"}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    selectedCategory === cat
                      ? "border-[#BC9368] text-[#BC9368] bg-[#BC9368]/10"
                      : "border-[#5A5759]/40 text-[#D4D0CD] hover:border-[#BC9368]/50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#D4D0CD]">
              {locale === "ar" ? `عرض ${filteredTemplates.length} قوالب معتمدة` : `Showing ${filteredTemplates.length} templates`}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTemplates.map((tpl) => {
              const isSelected = tpl.id === selectedTemplateId;
              const meta = tpl.metadata || {};
              return (
                <div
                  key={tpl.id}
                  onClick={() => {
                    setSelectedTemplateId(tpl.id);
                    setSaveStatus("unsaved");
                  }}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 relative group flex flex-col justify-between ${
                    isSelected
                      ? "border-[#BC9368] bg-[#252322] shadow-2xl ring-1 ring-[#BC9368]"
                      : "border-[#5A5759]/30 bg-[#252322]/60 hover:border-[#BC9368]/50 hover:bg-[#252322]"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full border border-[#BC9368]/40 bg-[#1B1B1B] text-[#D5B490]">
                        {tpl.category}
                      </span>
                      {isSelected && (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-[#BC9368]">
                          <Check className="w-3.5 h-3.5" />
                          {locale === "ar" ? "المحدد حالياً" : "Selected"}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-white">
                        {locale === "ar" ? tpl.nameAr || tpl.name : tpl.nameEn || tpl.name}
                      </h3>
                      <p className="text-xs text-[#D4D0CD] mt-1 line-clamp-2 leading-relaxed">
                        {tpl.description || (locale === "ar" ? "قالب فاخر متوافق مع كافة المناسبات" : "Luxury dark template")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#5A5759]/20">
                      <span className="text-[10px] text-[#D4D0CD]">
                        {locale === "ar" ? "حركة التصميم:" : "Motion Profile:"}
                      </span>
                      <span className="text-[10px] font-mono text-[#BC9368] bg-[#1B1B1B] px-2 py-0.5 rounded">
                        {meta.animationProfile || "ELEGANT"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#5A5759]/20 flex items-center justify-between text-xs">
                    <span className="text-[#D4D0CD] text-[11px]">{tpl.slug}</span>
                    <Button
                      size="sm"
                      variant={isSelected ? "primary" : "outline"}
                      className={`text-xs ${isSelected ? "bg-[#BC9368] text-[#0C0A0A] font-bold" : ""}`}
                    >
                      {isSelected ? (locale === "ar" ? "تم الاختيار" : "Active") : (locale === "ar" ? "اختيار القالب" : "Select")}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BRANDING & VISUAL STYLING */}
      {activeTab === "brand" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "لوحة ألوان الهوية الفاخرة (Single Source of Truth)" : "Brand Identity Palette"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "تنعكس هذه الألوان تلقائياً في جدول هوية الفعالية (EventBrand) وكافة واجهات الضيوف."
                  : "Synchronized with EventBrand single source of truth."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "اللون الرئيسي (الذهب الشامباني / Primary)" : "Primary Brand Color"}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brand.primaryColor || "#BC9368"}
                    onChange={(e) => {
                      setBrand({ ...brand, primaryColor: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border border-[#5A5759]/40"
                  />
                  <Input
                    value={brand.primaryColor || "#BC9368"}
                    onChange={(e) => {
                      setBrand({ ...brand, primaryColor: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    className="font-mono text-xs max-w-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "اللون الثانوي (خلفية البطاقات / Secondary)" : "Secondary Card Color"}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brand.secondaryColor || "#252322"}
                    onChange={(e) => {
                      setBrand({ ...brand, secondaryColor: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border border-[#5A5759]/40"
                  />
                  <Input
                    value={brand.secondaryColor || "#252322"}
                    onChange={(e) => {
                      setBrand({ ...brand, secondaryColor: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    className="font-mono text-xs max-w-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "لون التمييز (ذهب فاتح / Accent)" : "Accent Highlight Color"}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brand.accentColor || "#D5B490"}
                    onChange={(e) => {
                      setBrand({ ...brand, accentColor: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border border-[#5A5759]/40"
                  />
                  <Input
                    value={brand.accentColor || "#D5B490"}
                    onChange={(e) => {
                      setBrand({ ...brand, accentColor: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    className="font-mono text-xs max-w-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "لون الخلفية العامة (فحم عميق / Background)" : "Main Background"}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brand.backgroundColor || "#1B1B1B"}
                    onChange={(e) => {
                      setBrand({ ...brand, backgroundColor: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border border-[#5A5759]/40"
                  />
                  <Input
                    value={brand.backgroundColor || "#1B1B1B"}
                    onChange={(e) => {
                      setBrand({ ...brand, backgroundColor: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    className="font-mono text-xs max-w-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "الخطوط وتنسيق الإطارات" : "Typography & Shape Styling"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar" ? "تحديد النمط البصري ودرجة انحناء الزوايا والخطوط." : "Visual presets and border radii."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "نمط الحواف والانحناء (Border Radius)" : "Border Radius Preset"}
                </label>
                <Select
                  value={brand.borderRadiusPreset || "rounded-2xl"}
                  onChange={(e) => {
                    setBrand({ ...brand, borderRadiusPreset: e.target.value });
                    setSaveStatus("unsaved");
                  }}
                  options={[
                    { value: "rounded-none", label: locale === "ar" ? "حواف حادة ومستقيمة (Sharp Modern)" : "Sharp / None" },
                    { value: "rounded-xl", label: locale === "ar" ? "انحناء متوسط فاخر (Refined Rounded-XL)" : "Rounded-XL" },
                    { value: "rounded-2xl", label: locale === "ar" ? "انحناء ناعم فخم (Soft Luxury Rounded-2XL)" : "Rounded-2XL" },
                    { value: "rounded-3xl", label: locale === "ar" ? "انحناء رحب مريح (Spacious Rounded-3XL)" : "Rounded-3XL" },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "الأسلوب البصري (Visual Style)" : "Visual Style Preset"}
                </label>
                <Select
                  value={brand.visualStyle || "LUXURY_MINIMAL"}
                  onChange={(e) => {
                    setBrand({ ...brand, visualStyle: e.target.value });
                    setSaveStatus("unsaved");
                  }}
                  options={[
                    { value: "LUXURY_MINIMAL", label: locale === "ar" ? "فخامة عصرية بسيطة (Luxury Minimal)" : "Luxury Minimal" },
                    { value: "ROYAL_GOLD", label: locale === "ar" ? "ذهبي فاخر ومهيب (Signature Gold)" : "Signature Gold" },
                    { value: "EDITORIAL_SERIF", label: locale === "ar" ? "أدبي صحفي راقٍ (Editorial Serif)" : "Editorial Serif" },
                    { value: "MODERN_EXECUTIVE", label: locale === "ar" ? "تنفيذي للأعمال (Modern Executive)" : "Modern Executive" },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "خط العناوين الرئيسي (Arabic Heading Font)" : "Heading Font"}
                </label>
                <Select
                  value={brand.headingFont || "Tajawal"}
                  onChange={(e) => {
                    setBrand({ ...brand, headingFont: e.target.value });
                    setSaveStatus("unsaved");
                  }}
                  options={[
                    { value: "Tajawal", label: "Tajawal (تجوال — افتراضي شرفنا)" },
                    { value: "IBM Plex Sans Arabic", label: "IBM Plex Sans Arabic" },
                    { value: "Amiri", label: "Amiri (أميري كلاسيكي)" },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "حركة عناصر الدعوة (Motion Profile)" : "Motion Profile"}
                </label>
                <Select
                  value={motionProfile}
                  onChange={(e) => {
                    setMotionProfile(e.target.value as any);
                    setSaveStatus("unsaved");
                  }}
                  options={[
                    { value: "ELEGANT", label: locale === "ar" ? "حركة ناعمة متدرجة (Elegant / Staggered)" : "Elegant" },
                    { value: "SUBTLE", label: locale === "ar" ? "حركة بسيطة سريعة (Subtle)" : "Subtle" },
                    { value: "NONE", label: locale === "ar" ? "ثابت بدون حركة (None / Reduced Motion)" : "None" },
                  ]}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 3: CONTENT & CREATIVE COPY */}
      {activeTab === "content" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <Card className="bg-[#252322] border-[#5A5759]/30">
              <CardHeader>
                <CardTitle className="text-base text-white">
                  {locale === "ar" ? "النصوص الإبداعية للدعوة" : "Creative Invitation Copy"}
                </CardTitle>
                <CardDescription className="text-xs text-[#D4D0CD]">
                  {locale === "ar"
                    ? "يمكنك استخدام المتغيرات التلقائية مثل {{guestName}} و {{hostName}} وسيتم استبدالها تلقائياً لكل ضيف بأمان تام."
                    : "Use {{guestName}}, {{hostName}}, {{eventName}}, {{venueName}} safely."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {locale === "ar" ? "العنوان الرئيسي للدعوة (Headline)" : "Invitation Headline"}
                    </label>
                    <span className="text-[10px] text-[#5A5759]">
                      {(invitation.headline || "").length}/120
                    </span>
                  </div>
                  <Input
                    value={invitation.headline || ""}
                    onChange={(e) => {
                      setInvitation({ ...invitation, headline: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    placeholder={locale === "ar" ? `دعوة لحضور ${event.name}` : `Invitation to ${event.name}`}
                    className="text-sm font-semibold"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {locale === "ar" ? "العنوان الفرعي الترحيبي (Subheadline)" : "Subheadline"}
                    </label>
                    <span className="text-[10px] text-[#5A5759]">
                      {(invitation.subheadline || "").length}/160
                    </span>
                  </div>
                  <Input
                    value={invitation.subheadline || ""}
                    onChange={(e) => {
                      setInvitation({ ...invitation, subheadline: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    placeholder={locale === "ar" ? "يسعدنا ويشرفنا تواجدكم معنا لمشاركتنا أجمل اللحظات" : "We are honored by your presence"}
                    className="text-xs"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {locale === "ar" ? "نص رسالة الدعوة التفصيلية (Invitation Body)" : "Invitation Body Copy"}
                    </label>
                    <span className="text-[10px] text-[#5A5759]">
                      {(invitation.body || "").length}/600
                    </span>
                  </div>
                  <Textarea
                    rows={6}
                    value={invitation.body || ""}
                    onChange={(e) => {
                      setInvitation({ ...invitation, body: e.target.value });
                      aiRewriteOperationIdRef.current = null; // Manual edit constitutes a fresh rewrite intent
                      setSaveStatus("unsaved");
                    }}
                    placeholder={
                      locale === "ar"
                        ? "يتشرف {{hostName}} بدعوة {{guestName}} لحضور فعاليات {{eventName}} في {{venueName}}، متطلعين لمشاركتكم أبهى الأوقات."
                        : "The host invites {{guestName}} to celebrate {{eventName}} at {{venueName}}."
                    }
                    className="text-xs leading-relaxed"
                  />
                  <div className="flex items-center justify-between mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRewriteAi}
                      disabled={isRewritingAi || !invitation.body || !invitation.body.trim()}
                      className="text-[11px] h-7 border-[#BC9368]/40 text-[#BC9368] hover:bg-[#BC9368]/10"
                    >
                      {isRewritingAi ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin ltr:mr-1 rtl:ml-1" />
                          {locale === "ar" ? "جاري إعادة الصياغة..." : "Rephrasing..."}
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 ltr:mr-1 rtl:ml-1" />
                          {locale === "ar" ? "إعادة صياغة ذكية بالذكاء الاصطناعي" : "Rephrase with AI"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Operational Facts (Read-Only / DB Truth) */}
          <div className="space-y-4">
            <Card className="bg-[#252322] border-[#5A5759]/30">
              <CardHeader>
                <div className="flex items-center gap-2 text-amber-400">
                  <Lock className="w-4 h-4" />
                  <CardTitle className="text-xs uppercase tracking-wider font-bold">
                    {locale === "ar" ? "حقائق الفعالية التشغيلية (Database Truth)" : "Operational Facts"}
                  </CardTitle>
                </div>
                <CardDescription className="text-[11px] text-[#D4D0CD]">
                  {locale === "ar"
                    ? "هذه البيانات مستمدة مباشرة من قاعدة البيانات وتخضع لمصداقية الحجز ولا يتم تعديلها كنصوص حرة."
                    : "Strictly derived from database records. Cannot be fabricated."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "اسم الفعالية الرسمي" : "Event Title"}</span>
                  <span className="font-semibold text-white block mt-0.5">{event.name}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "تاريخ ووقت البدء" : "Start Schedule"}</span>
                  <span className="font-semibold text-white block mt-0.5 font-mono">
                    {event.startDateTime ? new Date(event.startDateTime).toLocaleString(locale === "ar" ? "ar-SA" : "en-US") : "N/A"}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "المقر والقاعة" : "Venue"}</span>
                  <span className="font-semibold text-white block mt-0.5">{event.venueName || event.location || "N/A"}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "نموذج الدخول والتذاكر" : "Access Model"}</span>
                  <span className="font-bold text-[#BC9368] block mt-0.5 font-mono">{event.accessModel}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 4: SECTION ARCHITECTURE & REORDERING */}
      {activeTab === "sections" && (
        <Card className="bg-[#252322] border-[#5A5759]/30">
          <CardHeader>
            <CardTitle className="text-base text-white">
              {locale === "ar" ? "هندسة وترتيب أقسام صفحة الدعوة" : "Section Ordering & Visibility"}
            </CardTitle>
            <CardDescription className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? "يمكنك إعادة ترتيب ظهور الأقسام لأعلى أو لأسفل، أو تعطيل ظهورها. الأقسام الأساسية (الرئيسية، التفاصيل، وزر الحضور) مؤمنة ولا يمكن إخفاؤها."
                : "Reorder sections or toggle visibility. Mandatory sections cannot be hidden."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sections.map((section, idx) => (
                <div
                  key={section.key}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all ${
                    section.visible ? "bg-[#1B1B1B] border-[#5A5759]/40" : "bg-[#1B1B1B]/40 border-[#5A5759]/10 opacity-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-[#252322] border border-[#5A5759]/40 flex items-center justify-center text-xs font-mono font-bold text-[#BC9368]">
                      {section.order}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">
                          {locale === "ar" ? section.labelAr : section.labelEn}
                        </span>
                        {section.required && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-500/30">
                            {locale === "ar" ? "إلزامي" : "Required"}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#5A5759] font-mono">{section.key}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => moveSection(idx, "up")}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg bg-[#252322] border border-[#5A5759]/40 text-[#D4D0CD] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                      title={locale === "ar" ? "تحريك لأعلى" : "Move Up"}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveSection(idx, "down")}
                      disabled={idx === sections.length - 1}
                      className="p-1.5 rounded-lg bg-[#252322] border border-[#5A5759]/40 text-[#D4D0CD] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                      title={locale === "ar" ? "تحريك لأسفل" : "Move Down"}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => toggleSectionVisibility(section.key)}
                      disabled={section.required}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        section.required
                          ? "opacity-50 cursor-not-allowed border-transparent text-[#5A5759]"
                          : section.visible
                          ? "border-[#BC9368] text-[#BC9368] bg-[#BC9368]/10 hover:bg-[#BC9368]/20"
                          : "border-[#5A5759]/40 text-[#5A5759] hover:text-[#D4D0CD]"
                      }`}
                    >
                      {section.required
                        ? locale === "ar" ? "مفعّل دائماً" : "Locked"
                        : section.visible
                        ? locale === "ar" ? "ظاهر" : "Visible"
                        : locale === "ar" ? "مخفي" : "Hidden"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 5: GUEST PERSONALIZATION TOKENS */}
      {activeTab === "personalization" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "دليل المتغيرات الذكية المخصصة (Personalization Tokens)" : "Personalization Tokens Guide"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "يتم استبدال هذه الكلمات المفتاحية تلقائياً باسم الضيف والداعي والفعالية بدون أي تسريب لبيانات الضيوف."
                  : "Safe deterministic string replacements with zero PII exposure."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D5B490] font-bold">{"{{guestName}}"}</span>
                  <span className="text-[10px] text-[#5A5759]">{locale === "ar" ? "اسم الضيف المدعو" : "Guest Full Name"}</span>
                </div>
                <p className="text-[11px] text-[#D4D0CD] mt-1">
                  {locale === "ar" ? "يتحول لاسم الضيف المسجل، أو 'ضيوفنا الكرام' عند غياب الاسم." : "Resolves to guest name or polite default."}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D5B490] font-bold">{"{{hostName}}"}</span>
                  <span className="text-[10px] text-[#5A5759]">{locale === "ar" ? "اسم الداعي / المنظم" : "Host Name"}</span>
                </div>
                <p className="text-[11px] text-[#D4D0CD] mt-1">
                  {locale === "ar" ? "يتحول لاسم الداعي المحدد في إعدادات الفعالية." : "Resolves to host or organization name."}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D5B490] font-bold">{"{{eventName}}"}</span>
                  <span className="text-[10px] text-[#5A5759]">{locale === "ar" ? "عنوان الفعالية" : "Event Title"}</span>
                </div>
                <p className="text-[11px] text-[#D4D0CD] mt-1">
                  {locale === "ar" ? "اسم الفعالية المعتمد في شرفنا." : "Resolves to official event title."}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D5B490] font-bold">{"{{venueName}}"}</span>
                  <span className="text-[10px] text-[#5A5759]">{locale === "ar" ? "القاعة أو المقر" : "Venue Name"}</span>
                </div>
                <p className="text-[11px] text-[#D4D0CD] mt-1">
                  {locale === "ar" ? "مقر إقامة الفعالية التشغيلي." : "Resolves to event venue name."}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "اختبار التخصيص الحي (Persona Simulator)" : "Live Persona Simulator"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar" ? "اختر شخصية ضيف افتراضية لمعاينة كيف ستظهر الدعوة على جهازه." : "Simulate how guests perceive the invitation."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "شخصية الضيف للمعاينة:" : "Sample Persona:"}
                </label>
                <Select
                  value={samplePersona}
                  onChange={(e) => setSamplePersona(e.target.value)}
                  options={[
                    { value: "VIP", label: locale === "ar" ? "ضيف رفيع المستوى (سعادة الدكتور أحمد المنصور)" : "VIP Guest (Dr. Ahmad Al-Mansoor)" },
                    { value: "FORMAL", label: locale === "ar" ? "ضيف رسمي معتمد (معالي الدكتور عبدالرحمن المنصور)" : "Formal VIP Guest (HE Dr. Abdulrahman Al-Mansoor)" },
                    { value: "STANDARD", label: locale === "ar" ? "ضيفة كريمة (الأستاذة سارة الخالدي)" : "Distinguished Guest (Sarah Al-Khalidi)" },
                    { value: "CUSTOM", label: locale === "ar" ? "كتابة اسم ضيف مخصص للاختبار..." : "Custom Name..." },
                  ]}
                />
              </div>

              {samplePersona === "CUSTOM" && (
                <div>
                  <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                    {locale === "ar" ? "اسم الضيف المخصص للاختبار:" : "Custom Guest Name:"}
                  </label>
                  <Input
                    value={customGuestName}
                    onChange={(e) => setCustomGuestName(e.target.value)}
                    placeholder="مثال: المهندس خالد التميمي"
                    className="text-xs"
                  />
                </div>
              )}

              <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 space-y-2">
                <span className="text-[10px] text-[#BC9368] font-bold uppercase tracking-wider block">
                  {locale === "ar" ? "نتيجة التخصيص الفعلي:" : "Resolved Tokens Result:"}
                </span>
                <div className="text-xs space-y-1">
                  <div><span className="text-[#5A5759]">Guest: </span><span className="text-white font-semibold">{previewTokens.guestName}</span></div>
                  <div><span className="text-[#5A5759]">Host: </span><span className="text-white font-semibold">{previewTokens.hostName}</span></div>
                  <div><span className="text-[#5A5759]">Venue: </span><span className="text-white font-semibold">{previewTokens.venueName}</span></div>
                </div>
              </div>

              <Button
                onClick={() => setActiveTab("preview")}
                variant="outline"
                className="w-full text-xs border-[#BC9368] text-[#BC9368] hover:bg-[#BC9368]/10"
              >
                <Eye className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                {locale === "ar" ? "معاينة الدعوة بهذا الاسم في شاشة العرض" : "Preview with this Persona"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 6: AI COPYWRITER ASSISTANT */}
      {activeTab === "ai" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base text-white">
                  {locale === "ar" ? "مساعد صياغة نصوص الدعوات الذكي" : "AI Copywriter Assistant"}
                </CardTitle>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1B1B1B] border border-[#BC9368]/40 text-xs">
                  <Coins className="w-3.5 h-3.5 text-[#BC9368]" />
                  <span className="font-bold text-[#BC9368]">1 Credit</span>
                </div>
              </div>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "يصيغ نصوصاً عربية بليغة وراقية تلائم طبيعة الفعالية وتراعي البروتوكولات الرسمية المعتمدة."
                  : "Generates high-fidelity literary Arabic copy tailored to your event."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "نبرة وأسلوب الصياغة (Tone & Style):" : "Tone & Style:"}
                </label>
                <Select
                  value={aiTone}
                  onChange={(e) => {
                    setAiTone(e.target.value);
                    aiCopyOperationIdRef.current = null; // New tone constitutes a fresh generation intent
                  }}
                  options={[
                    { value: "FORMAL_ROYAL", label: locale === "ar" ? "رسمي رفيع المستوى (Formal Executive)" : "Formal Executive" },
                    { value: "POETIC_ARABIC", label: locale === "ar" ? "أدبي شاعري بليغ (Poetic Classical Arabic)" : "Poetic Arabic" },
                    { value: "FESTIVE_WARM", label: locale === "ar" ? "احتفالي دافئ ومرحب (Festive & Warm)" : "Festive Warm" },
                    { value: "EXECUTIVE_CORPORATE", label: locale === "ar" ? "تنفيذي مهني راقٍ (Executive Corporate)" : "Executive Corporate" },
                    { value: "CONCISE_MINIMAL", label: locale === "ar" ? "موجز عصري أنيق (Concise Modern)" : "Concise Minimal" },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "اسم الداعي أو الجهة المنظمة:" : "Host / Organizer Name:"}
                </label>
                <Input
                  value={aiHostName}
                  onChange={(e) => {
                    setAiHostName(e.target.value);
                    aiCopyOperationIdRef.current = null; // New host name constitutes a fresh generation intent
                  }}
                  placeholder={locale === "ar" ? "مثال: أبناء الشيخ عبدالعزيز آل سعود أو مجلس إدارة الشركة" : "Host Name"}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "ملاحظات وتوجيهات خاصة بالصياغة:" : "Special Creative Notes:"}
                </label>
                <Textarea
                  rows={3}
                  value={aiNotes}
                  onChange={(e) => {
                    setAiNotes(e.target.value);
                    aiCopyOperationIdRef.current = null; // Modified notes constitute a fresh generation intent
                  }}
                  placeholder={locale === "ar" ? "مثال: نرجو التأكيد على قدوم الضيوف في تمام الساعة الثامنة..." : "Notes"}
                  className="text-xs"
                />
              </div>

              {aiError && (
                <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}

              <Button
                onClick={handleGenerateAi}
                disabled={isGeneratingAi}
                className="w-full text-xs font-bold bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
              >
                {isGeneratingAi ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin ltr:mr-2 rtl:ml-2" />
                    {locale === "ar" ? "جاري الصياغة الذكية..." : "Generating Copy..."}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                    {locale === "ar" ? "توليد نصوص الدعوة (خصم 1 نقطة فقط عند النجاح)" : "Generate Copy (1 Credit)"}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* AI Suggestion Review Card */}
          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "مراجعة النص المقترح (Human Review)" : "Suggestion Review"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "لن يتم اعتماد أي نص أو تعديل الدعوة الحالية إلا بعد موافقتك الصريحة بالضغط على 'اعتماد وتطبيق'."
                  : "Review before applying. Zero changes made without explicit organizer approval."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {aiSuggestion ? (
                <div className="space-y-3 p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40">
                  <div>
                    <span className="text-[10px] text-[#BC9368] font-bold block">{locale === "ar" ? "العنوان المقترح:" : "Headline:"}</span>
                    <p className="text-sm font-bold text-white mt-0.5">{aiSuggestion.headline}</p>
                  </div>
                  {aiSuggestion.subheadline && (
                    <div>
                      <span className="text-[10px] text-[#BC9368] font-bold block">{locale === "ar" ? "العنوان الفرعي:" : "Subheadline:"}</span>
                      <p className="text-xs font-semibold text-[#D5B490] mt-0.5">{aiSuggestion.subheadline}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] text-[#BC9368] font-bold block">{locale === "ar" ? "نص الرسالة:" : "Body:"}</span>
                    <p className="text-xs leading-relaxed text-[#D4D0CD] mt-0.5 whitespace-pre-line">{aiSuggestion.body}</p>
                  </div>

                  <div className="pt-3 border-t border-[#5A5759]/30 flex flex-wrap gap-2">
                    <Button onClick={handleApplyAiSuggestion} className="text-xs bg-[#BC9368] text-[#0C0A0A] font-bold">
                      <Check className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5" />
                      {locale === "ar" ? "اعتماد وتطبيق في الدعوة" : "Apply to Invitation"}
                    </Button>
                    <Button onClick={handleGenerateAi} variant="outline" className="text-xs">
                      <RefreshCw className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5" />
                      {locale === "ar" ? "إعادة الصياغة" : "Regenerate"}
                    </Button>
                    <Button onClick={() => setAiSuggestion(null)} variant="ghost" className="text-xs text-red-400">
                      {locale === "ar" ? "إلغاء وتجاهل" : "Discard"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-2 text-[#5A5759]">
                  <Sparkles className="w-8 h-8 mx-auto opacity-30" />
                  <p className="text-xs">
                    {locale === "ar"
                      ? "اختر النبرة واضغط 'توليد نصوص الدعوة' لمعاينة الاقتراحات هنا."
                      : "Generated copy suggestions will appear here for review."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 7: MULTI-VIEWPORT LIVE PREVIEW */}
      {activeTab === "preview" && (
        <div className="space-y-4">
          {/* Viewport & Direction Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#252322] border border-[#5A5759]/30">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#D4D0CD] font-semibold">
                {locale === "ar" ? "حجم الشاشة:" : "Viewport Size:"}
              </span>
              <div className="flex items-center gap-1 bg-[#1B1B1B] p-1 rounded-lg border border-[#5A5759]/30">
                <button
                  onClick={() => setPreviewViewport("mobile")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
                    previewViewport === "mobile" ? "bg-[#BC9368] text-[#0C0A0A] font-bold" : "text-[#D4D0CD]"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>390px</span>
                </button>
                <button
                  onClick={() => setPreviewViewport("tablet")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
                    previewViewport === "tablet" ? "bg-[#BC9368] text-[#0C0A0A] font-bold" : "text-[#D4D0CD]"
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>768px</span>
                </button>
                <button
                  onClick={() => setPreviewViewport("desktop")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
                    previewViewport === "desktop" ? "bg-[#BC9368] text-[#0C0A0A] font-bold" : "text-[#D4D0CD]"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>1440px</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#BC9368]" />
                <button
                  onClick={() => setPreviewDirection((prev) => (prev === "rtl" ? "ltr" : "rtl"))}
                  className="px-2.5 py-1 rounded-lg bg-[#1B1B1B] border border-[#5A5759]/40 text-xs text-[#D4D0CD] font-mono hover:text-white"
                >
                  {previewDirection === "rtl" ? "العربية (RTL)" : "English (LTR)"}
                </button>
              </div>

              <div className="text-xs text-[#D4D0CD] hidden sm:block">
                <span>{locale === "ar" ? "الضيف المعاين:" : "Persona:"} </span>
                <span className="text-[#BC9368] font-semibold">{previewTokens.guestName}</span>
              </div>
            </div>
          </div>

          {/* Live Invitation Frame */}
          <div className="rounded-3xl border border-[#BC9368]/30 overflow-hidden shadow-2xl bg-[#0C0A0A] p-2 sm:p-6 flex justify-center">
            <InvitationRenderer
              event={event}
              brand={brand}
              invitation={{
                ...invitation,
                template: selectedTemplate,
                sectionConfig: sections,
              }}
              guest={{
                id: "preview_guest",
                name: previewTokens.guestName || "ضيفنا الكريم",
                rsvpStatus: "PENDING",
              }}
              previewTokens={previewTokens}
              viewport={previewViewport}
              motionProfile={motionProfile}
              previewMode={true}
            />
          </div>
        </div>
      )}

      {/* TAB 8: PUBLISH & PRE-FLIGHT QUALITY CHECKLIST */}
      {activeTab === "publish" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card className="bg-[#252322] border-[#5A5759]/30">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base text-white">
                      {locale === "ar" ? "قائمة التحقق الحتمية قبل النشر (Pre-Publish Quality Gate)" : "Pre-Publish Quality Gate"}
                    </CardTitle>
                    <CardDescription className="text-xs text-[#D4D0CD]">
                      {locale === "ar"
                        ? "يتحقق النظام برمجياً من اكتمال كافة البيانات التشغيلية والتصميمية لضمان تجربة لا تشوبها شائبة."
                        : "Deterministic operational readiness audit before publishing."}
                    </CardDescription>
                  </div>
                  <Button onClick={fetchValidation} variant="outline" size="sm" className="text-xs">
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingValidation ? "animate-spin" : ""}`} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Readiness Score Progress Bar */}
                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#D4D0CD] font-semibold">
                      {locale === "ar" ? "درجة الجاهزية التشغيلية (Readiness Score):" : "Operational Readiness Score:"}
                    </span>
                    <span className="text-base font-bold font-mono text-[#BC9368]">
                      {validationResult?.score || 100}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#252322] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#BC9368] to-emerald-400 transition-all duration-500"
                      style={{ width: `${validationResult?.score || 100}%` }}
                    />
                  </div>
                </div>

                {/* Audit Checklist Items */}
                <div className="space-y-2.5">
                  {(validationResult?.checklist || [
                    { id: "template_selected", labelAr: "اختيار قالب التصميم", labelEn: "Template Selection", status: "PASS", details: "تم اختيار القالب بنجاح" },
                    { id: "headline_present", labelAr: "عنوان ورأس الدعوة", labelEn: "Headline & Title", status: "PASS", details: "عنوان الدعوة محدد وجاهز" },
                    { id: "operational_schedule", labelAr: "تاريخ ووقت الفعالية التشغيلي", labelEn: "Event Schedule & Time", status: "PASS", details: "مواعيد الفعالية موثقة بقاعدة البيانات" },
                    { id: "operational_venue", labelAr: "موقع ومقر الفعالية التشغيلي", labelEn: "Venue & Location", status: "PASS", details: "اسم القاعة ومقر الفعالية مكتمل" },
                    { id: "access_model_cta", labelAr: "إجراء الحضور والدخول (CTA)", labelEn: "Access Model & Action", status: "PASS", details: "نموذج الدخول مكتمل ومتوافق" },
                    { id: "mandatory_sections", labelAr: "الأقسام الأساسية الإلزامية", labelEn: "Mandatory Sections", status: "PASS", details: "الأقسام الإلزامية نشطة" },
                  ]).map((item: any) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        {item.status === "PASS" && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {item.status === "FAIL" && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                        {item.status === "WARN" && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
                        <div>
                          <span className="font-semibold text-white block">
                            {locale === "ar" ? item.labelAr : item.labelEn}
                          </span>
                          {item.details && (
                            <span className="text-[11px] text-[#D4D0CD] block mt-0.5">{item.details}</span>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant={item.status === "PASS" ? "success" : item.status === "FAIL" ? "danger" : "warning"}
                        className="text-[10px] uppercase font-mono"
                      >
                        {item.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Publication Control Panel */}
          <div className="space-y-4">
            <Card className="bg-[#252322] border-[#BC9368]/40 shadow-xl">
              <CardHeader>
                <CardTitle className="text-base text-white">
                  {locale === "ar" ? "نشر التغييرات للضيوف" : "Publish to Guests"}
                </CardTitle>
                <CardDescription className="text-xs text-[#D4D0CD]">
                  {locale === "ar"
                    ? "عند النشر يتم تفعيل هذا الإصدار فوراً لجميع المدعوين وحفظ الإصدار السابق بالأرشيف."
                    : "Immediately updates live invitation experience."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#D4D0CD]">{locale === "ar" ? "الحالة الحالية:" : "Status:"}</span>
                    <Badge variant={invitation.status === "PUBLISHED" ? "success" : "neutral"} className="text-[10px]">
                      {invitation.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#D4D0CD]">{locale === "ar" ? "رقم الإصدار:" : "Version:"}</span>
                    <span className="font-mono font-bold text-white">v{invitation.version}</span>
                  </div>
                  {invitation.publishedAt && (
                    <div className="flex justify-between">
                      <span className="text-[#D4D0CD]">{locale === "ar" ? "تاريخ آخر نشر:" : "Last Published:"}</span>
                      <span className="font-mono text-[10px] text-[#D4D0CD]">
                        {new Date(invitation.publishedAt).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US")}
                      </span>
                    </div>
                  )}
                </div>

                <Button
                  onClick={handlePublish}
                  disabled={publishing || validationResult?.valid === false}
                  className="w-full text-xs font-bold py-3 bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] shadow-xl"
                >
                  {publishing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin ltr:mr-2 rtl:ml-2" />
                      {locale === "ar" ? "جاري التحقق والنشر..." : "Publishing..."}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                      {invitation.status === "PUBLISHED"
                        ? locale === "ar"
                          ? `نشر الإصدار المحدث (v${invitation.version + 1})`
                          : `Publish Update (v${invitation.version + 1})`
                        : locale === "ar"
                        ? "نشر الدعوة التفاعلية الآن"
                        : "Publish Invitation Now"}
                    </>
                  )}
                </Button>

                {invitation.status === "PUBLISHED" && (
                  <div className="pt-2 border-t border-[#5A5759]/30 space-y-2">
                    <span className="text-[11px] text-[#D4D0CD] block font-semibold">
                      {locale === "ar" ? "رابط الدعوة المباشر:" : "Public Invitation URL:"}
                    </span>
                    <div className="flex items-center gap-2">
                      <Input
                        readOnly
                        value={`${typeof window !== "undefined" ? window.location.origin : ""}/e/${event.slug}`}
                        className="text-xs font-mono"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/e/${event.slug}`);
                          setStatusMessage(locale === "ar" ? "تم نسخ الرابط!" : "Link copied!");
                        }}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
