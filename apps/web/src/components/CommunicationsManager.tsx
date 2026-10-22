"use client";

import React, { useState, useEffect } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Card, Badge, CardHeader, CardTitle, CardDescription, CardContent } from "@sharrifna/ui";
import {
  Send,
  MessageSquare,
  Mail,
  Smartphone,
  Plus,
  RefreshCw,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  Users,
  Search,
  Filter,
} from "lucide-react";

interface CommunicationsManagerProps {
  eventId: string;
  eventTitle?: string;
}

export function CommunicationsManager({ eventId, eventTitle }: CommunicationsManagerProps) {
  const { locale } = useDirection();

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState<any | null>(null);
  const [recipients, setRecipients] = useState<any[]>([]);
  const [isLoadingRecipients, setIsLoadingRecipients] = useState(false);

  // Campaign Wizard State
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [title, setTitle] = useState("");
  const [channel, setChannel] = useState<"WHATSAPP" | "SMS" | "EMAIL">("WHATSAPP");
  const [targetAudience, setTargetAudience] = useState("ALL_GUESTS");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Preview State
  const [previewData, setPreviewData] = useState<any | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [audiencePreview, setAudiencePreview] = useState<{
    totalInAudience: number;
    validDeliverable: number;
    missingContact: number;
    optedOut: number;
    sampleRecipients: any[];
  } | null>(null);
  const [isLoadingAudiencePreview, setIsLoadingAudiencePreview] = useState(false);

  const availablePlaceholders = [
    { token: "{{guest_name}}", label: "اسم الضيف" },
    { token: "{{event_name}}", label: "اسم الفعالية" },
    { token: "{{event_date}}", label: "التاريخ" },
    { token: "{{event_time}}", label: "الوقت" },
    { token: "{{venue_name}}", label: "الموقع" },
    { token: "{{invitation_link}}", label: "رابط الدعوة" },
    { token: "{{rsvp_link}}", label: "رابط تأكيد الحضور" },
    { token: "{{registration_link}}", label: "رابط التسجيل" },
    { token: "{{ticket_link}}", label: "رابط التذكرة" },
    { token: "{{order_reference}}", label: "رقم المرجع" },
  ];

  async function loadCampaigns() {
    try {
      setIsLoading(true);
      const [resCmp, resTpl] = await Promise.all([
        fetch(`/api/v1/events/${eventId}/campaigns`),
        fetch(`/api/v1/message-templates`),
      ]);
      if (resCmp.ok) {
        const json = await resCmp.json();
        setCampaigns(json.data || []);
      }
      if (resTpl.ok) {
        const json = await resTpl.json();
        setTemplates(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load communications", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, [eventId]);

  async function loadAudiencePreview(audience: string, ch: string) {
    try {
      setIsLoadingAudiencePreview(true);
      const res = await fetch(`/api/v1/events/${eventId}/campaigns/preview-audience`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: audience,
          channel: ch,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setAudiencePreview(json.data);
      }
    } catch (err) {
      console.error("Audience preview failed", err);
    } finally {
      setIsLoadingAudiencePreview(false);
    }
  }

  useEffect(() => {
    if (isWizardOpen) {
      loadAudiencePreview(targetAudience, channel);
    }
  }, [isWizardOpen, targetAudience, channel, eventId]);

  async function loadRecipients(campaignId: string) {
    try {
      setIsLoadingRecipients(true);
      const res = await fetch(`/api/v1/events/${eventId}/campaigns/${campaignId}/recipients`);
      if (res.ok) {
        const json = await res.json();
        setRecipients(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load recipients", err);
    } finally {
      setIsLoadingRecipients(false);
    }
  }

  function handleSelectCampaign(cmp: any) {
    setSelectedCampaign(cmp);
    loadRecipients(cmp.id);
  }

  function handleSelectTemplate(tplId: string) {
    setSelectedTemplateId(tplId);
    const tpl = templates.find((t) => t.id === tplId);
    if (tpl) {
      setContent(tpl.content);
      if (tpl.subject) setSubject(tpl.subject);
      setChannel(tpl.channel);
    }
  }

  function insertPlaceholder(token: string) {
    setContent((prev) => prev + " " + token);
  }

  async function generatePreview() {
    try {
      setIsPreviewLoading(true);
      const res = await fetch(`/api/v1/events/${eventId}/messages/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, subject }),
      });
      if (res.ok) {
        const json = await res.json();
        setPreviewData(json.data);
      }
    } catch (err) {
      console.error("Failed to generate preview", err);
    } finally {
      setIsPreviewLoading(false);
    }
  }

  async function handleSendCampaign() {
    try {
      setIsSending(true);
      setErrorMsg("");

      // 1. Create Campaign
      const createRes = await fetch(`/api/v1/events/${eventId}/campaigns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          channel,
          targetAudience,
          templateId: selectedTemplateId || undefined,
          subject: channel === "EMAIL" ? subject : undefined,
          content,
        }),
      });

      if (!createRes.ok) {
        const errJson = await createRes.json();
        throw new Error(errJson.error?.message || "فشل إنشاء الحملة");
      }

      const createJson = await createRes.json();
      const campaignId = createJson.data.id;

      // 2. Dispatch Campaign Send
      const sendRes = await fetch(`/api/v1/events/${eventId}/campaigns/${campaignId}/send`, {
        method: "POST",
      });

      if (!sendRes.ok) {
        const errJson = await sendRes.json();
        throw new Error(errJson.error?.message || "فشل إرسال الحملة");
      }

      setIsWizardOpen(false);
      resetWizard();
      await loadCampaigns();
    } catch (err: any) {
      setErrorMsg(err.message || "حدث خطأ أثناء تنفيذ الحملة");
    } finally {
      setIsSending(false);
    }
  }

  function resetWizard() {
    setTitle("");
    setChannel("WHATSAPP");
    setTargetAudience("ALL_GUESTS");
    setSelectedTemplateId("");
    setSubject("");
    setContent("");
    setWizardStep(1);
    setPreviewData(null);
    setErrorMsg("");
  }

  return (
    <div className="space-y-6 text-start">
      {/* Header and Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#FFFFFF]">
            {locale === "ar" ? "إدارة الحملات والرسائل (Omnichannel)" : "Communications & Campaigns"}
          </h2>
          <p className="text-xs text-[#D4D0CD] mt-1">
            {locale === "ar"
              ? "إرسال الدعوات والتنبيهات المخصصة عبر واتساب والرسائل القصيرة والبريد مع تتبع التسليم في الوقت الفعلي"
              : "Personalized omnichannel invitations & reminders with real-time delivery tracking"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={loadCampaigns}
            disabled={isLoading}
            className="border-[#5A5759]/30"
          >
            <RefreshCw className={`w-3.5 h-3.5 me-1.5 ${isLoading ? "animate-spin" : ""}`} />
            {locale === "ar" ? "تحديث" : "Refresh"}
          </Button>

          <Button
            size="sm"
            onClick={() => {
              resetWizard();
              setIsWizardOpen(true);
            }}
            className="bg-[#BC9368] hover:bg-[#A37B52] text-[#0C0A0A] font-semibold"
          >
            <Plus className="w-3.5 h-3.5 me-1.5" />
            {locale === "ar" ? "إنشاء حملة جديدة" : "New Campaign"}
          </Button>
        </div>
      </div>

      {/* Campaigns List & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Campaigns List */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="bg-[#1B1B1B] border-[#252322]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center justify-between">
                <span>{locale === "ar" ? "سجل الحملات" : "Campaigns History"}</span>
                <span className="text-xs font-mono text-[#BC9368]">{campaigns.length}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 max-h-[600px] overflow-y-auto">
              {campaigns.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#5A5759]">
                  {locale === "ar" ? "لم يتم إرسال أي حملات بعد" : "No campaigns dispatched yet"}
                </div>
              ) : (
                campaigns.map((cmp) => {
                  const isSelected = selectedCampaign?.id === cmp.id;
                  return (
                    <div
                      key={cmp.id}
                      onClick={() => handleSelectCampaign(cmp)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#252322] border-[#BC9368]"
                          : "bg-[#141212] border-[#252322] hover:border-[#5A5759]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          {cmp.channel === "WHATSAPP" && <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />}
                          {cmp.channel === "SMS" && <Smartphone className="w-3.5 h-3.5 text-sky-400" />}
                          {cmp.channel === "EMAIL" && <Mail className="w-3.5 h-3.5 text-amber-400" />}
                          <span className="text-xs font-semibold text-[#FFFFFF] truncate max-w-[140px]">
                            {cmp.title}
                          </span>
                        </div>
                        <Badge
                          variant={
                            cmp.status === "COMPLETED"
                              ? "success"
                              : cmp.status === "FAILED"
                              ? "danger"
                              : "neutral"
                          }
                        >
                          {cmp.status}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#D4D0CD] pt-2 border-t border-[#252322]">
                        <span>{new Date(cmp.createdAt).toLocaleDateString()}</span>
                        <span className="font-mono text-[#BC9368]">
                          {cmp.sentCount} / {cmp.totalRecipients || 0}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Active Campaign Recipients Delivery Tracking */}
        <div className="lg:col-span-2">
          {selectedCampaign ? (
            <Card className="bg-[#1B1B1B] border-[#252322] space-y-4">
              <CardHeader className="pb-3 border-b border-[#252322]">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="text-base text-[#FFFFFF]">{selectedCampaign.title}</CardTitle>
                    <CardDescription className="text-xs text-[#D4D0CD]">
                      {locale === "ar"
                        ? `القناة: ${selectedCampaign.channel} • الجمهور: ${selectedCampaign.targetAudience}`
                        : `Channel: ${selectedCampaign.channel} • Audience: ${selectedCampaign.targetAudience}`}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="gold">
                      {locale === "ar" ? `مرسل: ${selectedCampaign.sentCount}` : `Sent: ${selectedCampaign.sentCount}`}
                    </Badge>
                    <Badge variant="success">
                      {locale === "ar"
                        ? `تم الاستلام: ${selectedCampaign.deliveredCount}`
                        : `Delivered: ${selectedCampaign.deliveredCount}`}
                    </Badge>
                    {selectedCampaign.failedCount > 0 && (
                      <Badge variant="danger">
                        {locale === "ar"
                          ? `فشل: ${selectedCampaign.failedCount}`
                          : `Failed: ${selectedCampaign.failedCount}`}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#D4D0CD]">
                  <span className="font-semibold text-[#FFFFFF]">
                    {locale === "ar" ? "قائمة المستلمين والتتبع اللحظي" : "Recipient Delivery Status"}
                  </span>
                  <span className="text-[11px] text-[#5A5759]">
                    {locale === "ar" ? "أرقام وبيانات الاتصال مقنعة للخصوصية" : "Sensitive contacts masked"}
                  </span>
                </div>

                <div className="rounded-xl border border-[#252322] overflow-x-auto">
                  <table className="w-full text-xs text-start">
                    <thead className="bg-[#141212] text-[#D4D0CD] border-b border-[#252322]">
                      <tr>
                        <th className="py-2.5 px-3">{locale === "ar" ? "المستلم" : "Recipient"}</th>
                        <th className="py-2.5 px-3">{locale === "ar" ? "وجهة الاتصال" : "Destination"}</th>
                        <th className="py-2.5 px-3">{locale === "ar" ? "الحالة" : "Status"}</th>
                        <th className="py-2.5 px-3">{locale === "ar" ? "التوقيت" : "Time"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#252322]">
                      {isLoadingRecipients ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-[#5A5759]">
                            {locale === "ar" ? "جاري تحميل تفاصيل التسليم..." : "Loading delivery records..."}
                          </td>
                        </tr>
                      ) : recipients.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-[#5A5759]">
                            {locale === "ar" ? "لا يوجد مستلمون مسجلون لهذه الحملة" : "No recipients logged"}
                          </td>
                        </tr>
                      ) : (
                        recipients.map((rec) => (
                          <tr key={rec.id} className="hover:bg-[#252322]/40 transition-colors">
                            <td className="py-2.5 px-3 font-medium text-[#FFFFFF]">{rec.recipientName}</td>
                            <td className="py-2.5 px-3 font-mono text-[#D4D0CD]">{rec.destination}</td>
                            <td className="py-2.5 px-3">
                              <Badge
                                variant={
                                  rec.status === "READ"
                                    ? "success"
                                    : rec.status === "DELIVERED"
                                    ? "success"
                                    : rec.status === "FAILED" || rec.status === "BOUNCED"
                                    ? "danger"
                                    : "neutral"
                                }
                              >
                                {rec.status}
                              </Badge>
                            </td>
                            <td className="py-2.5 px-3 text-[#5A5759]">
                              {rec.sentAt ? new Date(rec.sentAt).toLocaleTimeString() : "-"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="p-12 rounded-2xl bg-[#1B1B1B] border border-[#252322] flex flex-col items-center justify-center text-center space-y-3">
              <Send className="w-10 h-10 text-[#5A5759]" />
              <h3 className="text-sm font-semibold text-[#FFFFFF]">
                {locale === "ar" ? "اختر حملة لعرض تفاصيلها" : "Select a campaign to inspect details"}
              </h3>
              <p className="text-xs text-[#D4D0CD] max-w-sm">
                {locale === "ar"
                  ? "يمكنك مراقبة حالة تسليم كل رسالة، وتأكيد وصولها وقراءتها بواسطة الضيوف"
                  : "Track per-recipient delivery events, read receipts, and delivery guarantees"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Campaign Wizard Modal */}
      {isWizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#1B1B1B] border border-[#252322] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-6 p-6">
            <div className="flex items-center justify-between border-b border-[#252322] pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "معالج إنشاء وإرسال الحملة" : "Campaign Creation Wizard"}
                </h3>
                <span className="text-xs text-[#BC9368]">
                  {locale === "ar" ? `الخطوة ${wizardStep} من 3` : `Step ${wizardStep} of 3`}
                </span>
              </div>
              <button
                onClick={() => setIsWizardOpen(false)}
                className="text-[#5A5759] hover:text-[#FFFFFF] text-sm"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Step 1: Target Audience & Channel */}
            {wizardStep === 1 && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#FFFFFF] mb-1.5">
                    {locale === "ar" ? "عنوان الحملة الداخلي" : "Campaign Title"}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثال: دعوة كبار الشخصيات - تذكير الأسبوع الأخير"
                    className="w-full bg-[#141212] border border-[#252322] rounded-xl px-3.5 py-2 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#FFFFFF] mb-1.5">
                      {locale === "ar" ? "قناة الإرسال" : "Dispatch Channel"}
                    </label>
                    <select
                      value={channel}
                      onChange={(e) => setChannel(e.target.value as any)}
                      className="w-full bg-[#141212] border border-[#252322] rounded-xl px-3 py-2 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    >
                      <option value="WHATSAPP">واتساب (WhatsApp)</option>
                      <option value="SMS">رسائل نصية قصيرة (SMS)</option>
                      <option value="EMAIL">بريد إلكتروني (Email)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#FFFFFF] mb-1.5">
                      {locale === "ar" ? "الفئة المستهدفة" : "Target Audience"}
                    </label>
                    <select
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      className="w-full bg-[#141212] border border-[#252322] rounded-xl px-3 py-2 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    >
                      <option value="ALL_GUESTS">جميع قائمة الضيوف (All Guests)</option>
                      <option value="CONFIRMED">الضيوف المؤكد حضورهم (Confirmed RSVP)</option>
                      <option value="NO_RESPONSE">الضيوف الذين لم يردوا (No Response)</option>
                      <option value="REGISTRANTS">المسجلون في الفعالية (Registrants)</option>
                      <option value="TICKET_HOLDERS">حاملو التذاكر الصالحة (Ticket Holders)</option>
                    </select>
                  </div>
                </div>

                {/* Live Audience Preview Box */}
                <div className="p-3.5 bg-[#141212] rounded-xl border border-[#252322] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{locale === "ar" ? "معاينة الجمهور وتفضيلات التواصل" : "Audience & Preferences Preview"}</span>
                    </span>
                    {isLoadingAudiencePreview && (
                      <span className="text-[10px] text-[#5A5759] flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        {locale === "ar" ? "جارٍ الحساب..." : "Computing..."}
                      </span>
                    )}
                  </div>

                  {audiencePreview && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                      <div className="p-2 rounded-lg bg-[#1B1B1B] border border-[#252322]">
                        <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "إجمالي الفئة" : "Total In Audience"}</span>
                        <span className="text-sm font-bold text-white">{audiencePreview.totalInAudience}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-[#1B1B1B] border border-[#34C759]/30">
                        <span className="text-[10px] text-[#34C759] block">{locale === "ar" ? "مؤهل للإرسال" : "Deliverable"}</span>
                        <span className="text-sm font-bold text-[#34C759]">{audiencePreview.validDeliverable}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-[#1B1B1B] border border-amber-500/30">
                        <span className="text-[10px] text-amber-400 block">{locale === "ar" ? "بدون وجهة اتصال" : "Missing Contact"}</span>
                        <span className="text-sm font-bold text-amber-400">{audiencePreview.missingContact}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-[#1B1B1B] border border-[#5A5759]/30">
                        <span className="text-[10px] text-[#5A5759] block">{locale === "ar" ? "ملغيو الاشتراك" : "Opted Out"}</span>
                        <span className="text-sm font-bold text-[#5A5759]">{audiencePreview.optedOut}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 flex justify-end">
                  <Button
                    size="sm"
                    disabled={!title.trim()}
                    onClick={() => setWizardStep(2)}
                    className="bg-[#BC9368] text-[#0C0A0A] font-semibold"
                  >
                    {locale === "ar" ? "التالي: اختيار القالب وصياغة الرسالة" : "Next: Message Composer"}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Template Selection & Content Composition */}
            {wizardStep === 2 && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#FFFFFF] mb-1.5">
                    {locale === "ar" ? "اختر قالباً جاهزاً (اختياري)" : "Preset Template"}
                  </label>
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => handleSelectTemplate(e.target.value)}
                    className="w-full bg-[#141212] border border-[#252322] rounded-xl px-3 py-2 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                  >
                    <option value="">-- تخصيص رسالة جديدة بدون قالب --</option>
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name} ({tpl.channel})
                      </option>
                    ))}
                  </select>
                </div>

                {channel === "EMAIL" && (
                  <div>
                    <label className="block font-semibold text-[#FFFFFF] mb-1.5">
                      {locale === "ar" ? "عنوان البريد (Subject)" : "Email Subject"}
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="دعوتكم لحضور {{event_name}}"
                      className="w-full bg-[#141212] border border-[#252322] rounded-xl px-3.5 py-2 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    />
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-semibold text-[#FFFFFF]">
                      {locale === "ar" ? "نص الرسالة" : "Message Body"}
                    </label>
                    <span className="text-[11px] text-[#5A5759]">
                      {locale === "ar" ? "انقر لإدراج المتغيرات" : "Click to insert tokens"}
                    </span>
                  </div>

                  {/* Placeholders Bar */}
                  <div className="flex flex-wrap gap-1.5 mb-2 p-2 bg-[#141212] rounded-xl border border-[#252322]">
                    {availablePlaceholders.map((p) => (
                      <button
                        key={p.token}
                        type="button"
                        onClick={() => insertPlaceholder(p.token)}
                        className="px-2 py-1 rounded bg-[#252322] hover:bg-[#BC9368]/20 hover:text-[#D5B490] border border-[#5A5759]/30 text-[10px] text-[#D4D0CD] font-mono transition-colors"
                      >
                        {p.token}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={6}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="اكتب نص الرسالة هنا مع تضمين المتغيرات المناسبة..."
                    className="w-full bg-[#141212] border border-[#252322] rounded-xl p-3 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368] font-sans"
                  />
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <Button variant="outline" size="sm" onClick={() => setWizardStep(1)}>
                    {locale === "ar" ? "السابق" : "Back"}
                  </Button>
                  <Button
                    size="sm"
                    disabled={!content.trim()}
                    onClick={async () => {
                      await generatePreview();
                      setWizardStep(3);
                    }}
                    className="bg-[#BC9368] text-[#0C0A0A] font-semibold"
                  >
                    {locale === "ar" ? "التالي: معاينة وتأكيد الإرسال" : "Next: Preview & Dispatch"}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Preview & Dispatch Confirmation */}
            {wizardStep === 3 && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-[#141212] border border-[#252322] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#252322] pb-2">
                    <span className="font-semibold text-[#FFFFFF]">
                      {locale === "ar" ? "المعاينة التفاعلية لبيانات الضيف" : "Interactive Live Preview"}
                    </span>
                    <Badge variant="gold">
                      {previewData?.previewGuestName || "عينة افتراضية"}
                    </Badge>
                  </div>

                  {channel === "EMAIL" && previewData?.renderedSubject && (
                    <div className="font-semibold text-[#D5B490]">
                      {previewData.renderedSubject}
                    </div>
                  )}

                  <div className="whitespace-pre-line text-[#D4D0CD] leading-relaxed bg-[#1B1B1B] p-3 rounded-xl border border-[#252322]">
                    {previewData?.renderedContent || content}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-300 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-semibold block">
                      {locale === "ar" ? "تأكيد إرسال الحملة اللحظي" : "Dispatch Confirmation"}
                    </span>
                    <p className="text-[11px] text-amber-200/80">
                      {locale === "ar"
                        ? "سيتم تجميع وإرسال الرسائل بشكل منفصل لكل مستلم لضمان خصوصية البيانات وعدم تكرار الإرسال."
                        : "Each message will be compiled strictly per-recipient to guarantee isolation and zero leakage."}
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <Button variant="outline" size="sm" onClick={() => setWizardStep(2)} disabled={isSending}>
                    {locale === "ar" ? "السابق" : "Back"}
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSendCampaign}
                    disabled={isSending}
                    className="bg-[#BC9368] hover:bg-[#A37B52] text-[#0C0A0A] font-semibold"
                  >
                    {isSending ? (
                      <span className="flex items-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        {locale === "ar" ? "جاري الإرسال والمعالجة..." : "Dispatching..."}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <Send className="w-3.5 h-3.5" />
                        {locale === "ar" ? "تأكيد وإطلاق الحملة الآن" : "Launch Campaign Now"}
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
