"use client";

import React, { useState, useEffect } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@sharrifna/ui";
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
  Monitor,
  Check,
} from "lucide-react";

export interface InvitationStudioProps {
  eventId: string;
  event: any;
}

export function InvitationStudio({ eventId, event }: InvitationStudioProps) {
  const { locale } = useDirection();

  const [activeTab, setActiveTab] = useState<"templates" | "brand" | "content" | "ai" | "preview">("templates");
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("desktop");

  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const [brand, setBrand] = useState<any>({
    primaryColor: "#BC9368",
    secondaryColor: "#252322",
    accentColor: "#D5B490",
    backgroundColor: "#1B1B1B",
    textColor: "#FFFFFF",
    borderRadiusPreset: "rounded-2xl",
    visualStyle: "LUXURY_MINIMAL",
  });

  const [invitation, setInvitation] = useState<any>({
    headline: "",
    subheadline: "",
    body: "",
    status: "DRAFT",
    version: 1,
  });

  const [wallet, setWallet] = useState<any>({ balance: 0 });
  const [aiTone, setAiTone] = useState<string>("FORMAL_ROYAL");
  const [aiHostName, setAiHostName] = useState<string>("");
  const [aiNotes, setAiNotes] = useState<string>("");
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);
  const [showCreditConfirm, setShowCreditConfirm] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [publishing, setPublishing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [tplRes, brandRes, invRes, walletRes] = await Promise.all([
          fetch("/api/v1/invitation-templates"),
          fetch("/api/v1/events/" + eventId + "/brand"),
          fetch("/api/v1/events/" + eventId + "/invitation"),
          fetch("/api/v1/ai/credits"),
        ]);

        if (tplRes.ok) {
          const tplJson = await tplRes.json();
          const list = tplJson.data || [];
          setTemplates(list);
          const cats = Array.from(new Set(list.map((t: any) => t.category))) as string[];
          setCategories(cats);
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

  const handleSaveDraft = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      await Promise.all([
        fetch("/api/v1/events/" + eventId + "/brand", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(brand),
        }),
        fetch("/api/v1/events/" + eventId + "/invitation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: selectedTemplateId,
            headline: invitation.headline,
            subheadline: invitation.subheadline,
            body: invitation.body,
          }),
        }),
      ]);
      setStatusMessage(locale === "ar" ? "تم حفظ المسودة بنجاح" : "Draft saved successfully");
    } catch (err) {
      setStatusMessage(locale === "ar" ? "فشل الحفظ" : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    setStatusMessage(null);
    try {
      await handleSaveDraft();
      const res = await fetch("/api/v1/events/" + eventId + "/invitation/publish", {
        method: "POST",
      });
      if (res.ok) {
        const json = await res.json();
        setInvitation(json.data);
        setStatusMessage(locale === "ar" ? "تم نشر الدعوة التفاعلية بنجاح!" : "Invitation published successfully!");
      } else {
        setStatusMessage(locale === "ar" ? "تعذر نشر الدعوة" : "Failed to publish");
      }
    } catch (err) {
      setStatusMessage(locale === "ar" ? "خطأ أثناء النشر" : "Publishing error");
    } finally {
      setPublishing(false);
    }
  };

  const handleGenerateAi = async () => {
    setIsGeneratingAi(true);
    setShowCreditConfirm(false);
    try {
      const res = await fetch("/api/v1/events/" + eventId + "/ai/invitation-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tone: aiTone,
          language: locale === "ar" ? "ar" : "en",
          hostName: aiHostName,
          notes: aiNotes,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setAiSuggestion(json.data);
        setWallet((prev: any) => ({ ...prev, balance: Math.max(0, prev.balance - 1) }));
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error?.message || "Failed to generate AI copy");
      }
    } catch (err) {
      alert("AI Generation error");
    } finally {
      setIsGeneratingAi(false);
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
    setAiSuggestion(null);
    setActiveTab("preview");
  };

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];
  const filteredTemplates = selectedCategory === "ALL"
    ? templates
    : templates.filter((t) => t.category === selectedCategory);

  return (
    <div className="space-y-6 text-start">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#252322] border border-[#5A5759]/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              {locale === "ar" ? "أستوديو تصميم الدعوات التفاعلية" : "Interactive Invitation Studio"}
            </h2>
            <p className="text-xs text-[#D4D0CD]">
              {locale === "ar" ? "خصص تصميم وهوية دعوتك بدقة فائقة مع مساعدة الذكاء الاصطناعي" : "Fine-tune design, brand & AI copy"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 text-xs">
            <Coins className="w-4 h-4 text-[#BC9368]" />
            <span className="text-[#D4D0CD]">{locale === "ar" ? "رصيد الذكاء الاصطناعي:" : "AI Credits:"}</span>
            <span className="font-bold text-[#BC9368]">{wallet.balance}</span>
          </div>
          <Button onClick={handleSaveDraft} disabled={saving} variant="outline" className="text-xs">
            {saving ? (locale === "ar" ? "جاري الحفظ..." : "Saving...") : (locale === "ar" ? "حفظ كمسودة" : "Save Draft")}
          </Button>
          <Button onClick={handlePublish} disabled={publishing} className="text-xs bg-[#BC9368] text-black font-bold">
            {publishing ? (locale === "ar" ? "جاري النشر..." : "Publishing...") : (locale === "ar" ? "نشر الدعوة" : "Publish")}
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-xl bg-[#BC9368]/10 border border-[#BC9368]/40 text-xs text-[#BC9368] flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[#5A5759]/30 pb-3">
        {[
          { id: "templates", labelAr: "القوالب (14)", labelEn: "Templates (14)", icon: Layout },
          { id: "brand", labelAr: "الهوية والألوان", labelEn: "Brand & Colors", icon: Palette },
          { id: "content", labelAr: "نصوص الدعوة", labelEn: "Content & Copy", icon: Send },
          { id: "ai", labelAr: "مساعد الذكاء الاصطناعي", labelEn: "AI Copywriter", icon: Sparkles },
          { id: "preview", labelAr: "معاينة حية", labelEn: "Live Preview", icon: Eye },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={"flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all " +
                (active
                  ? "bg-[#BC9368] text-black shadow-md"
                  : "bg-[#252322] text-[#D4D0CD] hover:text-white border border-[#5A5759]/20")}
            >
              <Icon className="w-4 h-4" />
              <span>{locale === "ar" ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "templates" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={"px-3 py-1 rounded-full text-xs font-medium border " +
                (selectedCategory === "ALL" ? "border-[#BC9368] text-[#BC9368] bg-[#BC9368]/10" : "border-[#5A5759]/40 text-[#D4D0CD]")}
            >
              {locale === "ar" ? "الكل" : "All"}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={"px-3 py-1 rounded-full text-xs font-medium border " +
                  (selectedCategory === cat ? "border-[#BC9368] text-[#BC9368] bg-[#BC9368]/10" : "border-[#5A5759]/40 text-[#D4D0CD]")}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredTemplates.map((t) => {
              const isSelected = selectedTemplateId === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTemplateId(t.id)}
                  className={"p-4 rounded-2xl cursor-pointer transition-all border text-start " +
                    (isSelected
                      ? "bg-[#252322] border-[#BC9368] shadow-lg ring-1 ring-[#BC9368]"
                      : "bg-[#1B1B1B] border-[#5A5759]/30 hover:border-[#BC9368]/50")}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#0C0A0A] text-[#BC9368] border border-[#BC9368]/20">
                      {t.category}
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-[#BC9368]" />}
                  </div>
                  <h4 className="font-bold text-sm text-white">{t.name}</h4>
                  <p className="text-xs text-[#D4D0CD] mt-1 line-clamp-2">{t.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "brand" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <CardHeader>
              <CardTitle>{locale === "ar" ? "ألوان الهوية البصرية" : "Brand Palette"}</CardTitle>
              <CardDescription>{locale === "ar" ? "الألوان الرسمية المعتمدة للدعوة التفاعلية" : "Dark luxury color tokens"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "اللون الذهبي الأساسي (Primary)" : "Primary Gold"}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brand.primaryColor || "#BC9368"}
                    onChange={(e) => setBrand({ ...brand, primaryColor: e.target.value })}
                    className="w-10 h-10 rounded-lg bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={brand.primaryColor || "#BC9368"}
                    onChange={(e) => setBrand({ ...brand, primaryColor: e.target.value })}
                    className="flex-1 p-2 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "اللون الثانوي للبطاقات (Secondary)" : "Card Surface"}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brand.secondaryColor || "#252322"}
                    onChange={(e) => setBrand({ ...brand, secondaryColor: e.target.value })}
                    className="w-10 h-10 rounded-lg bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={brand.secondaryColor || "#252322"}
                    onChange={(e) => setBrand({ ...brand, secondaryColor: e.target.value })}
                    className="flex-1 p-2 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="space-y-4">
            <CardHeader>
              <CardTitle>{locale === "ar" ? "النمط البصري" : "Visual Style"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "استدارة الحواف (Border Radius)" : "Border Radius"}</label>
                <select
                  value={brand.borderRadiusPreset || "rounded-2xl"}
                  onChange={(e) => setBrand({ ...brand, borderRadiusPreset: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                >
                  <option value="rounded-none">None (0px)</option>
                  <option value="rounded-lg">Rounded (8px)</option>
                  <option value="rounded-2xl">Modern 2XL (16px)</option>
                  <option value="rounded-3xl">Pill Luxury (24px)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "النمط البصري (Visual Style)" : "Visual Style"}</label>
                <select
                  value={brand.visualStyle || "LUXURY_MINIMAL"}
                  onChange={(e) => setBrand({ ...brand, visualStyle: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                >
                  <option value="LUXURY_MINIMAL">Luxury Minimal (Official)</option>
                  <option value="FROSTED_GLASS">Frosted Glass (Aero Dark)</option>
                  <option value="ROYAL_GOLD">Royal Gold Highlight</option>
                  <option value="MODERN_HIGH_TECH">Modern High Tech</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "content" && (
        <Card className="space-y-4">
          <CardHeader>
            <CardTitle>{locale === "ar" ? "صياغة نص الدعوة" : "Invitation Copy"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div>
              <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "العنوان الرئيسي" : "Headline"}</label>
              <input
                type="text"
                value={invitation.headline || ""}
                onChange={(e) => setInvitation({ ...invitation, headline: e.target.value })}
                placeholder={event.name}
                className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
              />
            </div>
            <div>
              <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "العنوان الفرعي" : "Subheadline"}</label>
              <input
                type="text"
                value={invitation.subheadline || ""}
                onChange={(e) => setInvitation({ ...invitation, subheadline: e.target.value })}
                placeholder={locale === "ar" ? "يسعدنا ويشرفنا حضوركم" : "Cordially invites you"}
                className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
              />
            </div>
            <div>
              <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "نص الدعوة والترحيب" : "Body Text"}</label>
              <textarea
                rows={4}
                value={invitation.body || ""}
                onChange={(e) => setInvitation({ ...invitation, body: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === "ai" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#BC9368]" />
                <CardTitle>{locale === "ar" ? "توليد الصياغة بالذكاء الاصطناعي" : "AI Copywriting Studio"}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "نبرة وأسلوب الصياغة (Tone)" : "Tone of Voice"}</label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                >
                  <option value="FORMAL_ROYAL">فخامة رسمية فاخرة (Formal Luxury)</option>
                  <option value="POETIC_ARABIC">شاعري أدبي فصيح (Poetic Arabic)</option>
                  <option value="WARM_FAMILY">دفء عائلي ومحبة (Warm Family)</option>
                  <option value="CORPORATE_MODERN">أعمال وريادة حديثة (Corporate Modern)</option>
                  <option value="CONCISE_MINIMAL">موجز أنيق (Concise Minimal)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "اسم الداعي / المضيف (اختياري)" : "Host Name"}</label>
                <input
                  type="text"
                  value={aiHostName}
                  onChange={(e) => setAiHostName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                />
              </div>
              <div className="pt-2">
                <Button
                  onClick={() => setShowCreditConfirm(true)}
                  disabled={isGeneratingAi || wallet.balance < 1}
                  className="w-full bg-[#BC9368] text-black font-bold flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isGeneratingAi
                      ? (locale === "ar" ? "جاري التوليد..." : "Generating...")
                      : (locale === "ar" ? "توليد نص الدعوة (1 نقطة AI)" : "Generate Copy (1 Credit)")}
                  </span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="space-y-4">
            <CardHeader>
              <CardTitle>{locale === "ar" ? "مراجعة النص المقترح" : "AI Review"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {aiSuggestion ? (
                <div className="space-y-3 p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40">
                  <div>
                    <span className="text-[#BC9368] font-bold block">{locale === "ar" ? "العنوان:" : "Headline:"}</span>
                    <p className="text-white font-semibold text-sm mt-0.5">{aiSuggestion.headline}</p>
                  </div>
                  <div>
                    <span className="text-[#BC9368] font-bold block">{locale === "ar" ? "العنوان الفرعي:" : "Subheadline:"}</span>
                    <p className="text-[#D4D0CD] mt-0.5">{aiSuggestion.subheadline}</p>
                  </div>
                  <div>
                    <span className="text-[#BC9368] font-bold block">{locale === "ar" ? "النص المقترح:" : "Body:"}</span>
                    <p className="text-[#D4D0CD] mt-0.5 whitespace-pre-line">{aiSuggestion.body}</p>
                  </div>
                  <div className="pt-3 flex gap-2">
                    <Button onClick={handleApplyAiSuggestion} className="bg-[#BC9368] text-black font-bold text-xs">
                      {locale === "ar" ? "اعتماد النص في الدعوة" : "Apply to Invitation"}
                    </Button>
                    <Button onClick={() => setAiSuggestion(null)} variant="outline" className="text-xs">
                      {locale === "ar" ? "إلغاء" : "Discard"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-[#D4D0CD]">
                  <Sparkles className="w-8 h-8 mx-auto text-[#5A5759] mb-2" />
                  <p>{locale === "ar" ? "لم يتم توليد نص بعد. اضغط توليد." : "No suggestions generated yet."}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "preview" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#252322] border border-[#5A5759]/30">
            <span className="text-xs font-semibold text-white">
              {locale === "ar" ? "معاينة حية للدعوة التفاعلية كما سيراها الضيف" : "Live Guest View"}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPreviewDevice("desktop")}
                className={"p-2 rounded-lg border " + (previewDevice === "desktop" ? "border-[#BC9368] text-[#BC9368] bg-[#1B1B1B]" : "border-transparent text-[#D4D0CD]")}
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewDevice("mobile")}
                className={"p-2 rounded-lg border " + (previewDevice === "mobile" ? "border-[#BC9368] text-[#BC9368] bg-[#1B1B1B]" : "border-transparent text-[#D4D0CD]")}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex justify-center p-4 bg-[#0C0A0A] rounded-2xl border border-[#5A5759]/20 overflow-hidden">
            <div className={previewDevice === "mobile" ? "w-[375px] border-4 border-[#252322] rounded-3xl overflow-hidden shadow-2xl" : "w-full max-w-4xl"}>
              <InvitationRenderer
                event={event}
                brand={brand}
                invitation={{
                  ...invitation,
                  template: selectedTemplate,
                }}
                previewMode={true}
              />
            </div>
          </div>
        </div>
      )}

      {showCreditConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="max-w-md w-full p-6 rounded-2xl bg-[#252322] border border-[#BC9368] space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#BC9368]/20 flex items-center justify-center text-[#BC9368]">
                <Coins className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-base">
                {locale === "ar" ? "تأكيد خصم رصيد الذكاء الاصطناعي" : "Confirm AI Credit Usage"}
              </h3>
            </div>
            <p className="text-xs text-[#D4D0CD] leading-relaxed">
              {locale === "ar"
                ? "سيتم خصم (1) نقطة من رصيد الذكاء الاصطناعي الخاص بك لتوليد صياغة دعوة فاخرة للمناسبة. رصيدك الحالي هو " + wallet.balance + " نقطة."
                : "This operation costs 1 AI credit. Your current balance is " + wallet.balance + " credits."}
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button onClick={() => setShowCreditConfirm(false)} variant="outline" className="text-xs">
                {locale === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button onClick={handleGenerateAi} className="bg-[#BC9368] text-black font-bold text-xs">
                {locale === "ar" ? "تأكيد وتوليد" : "Confirm & Deduct"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
