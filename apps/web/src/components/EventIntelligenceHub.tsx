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
  Input,
  Badge,
} from "@sharrifna/ui";
import {
  ShieldAlert,
  Sparkles,
  Users,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Send,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Image as ImageIcon,
  Star,
  RefreshCw,
} from "lucide-react";
import {
  EventRiskAssessment,
  AssistantResponse,
  TeamWorkloadOverview,
  PostEventSummary,
  EventFeedbackSummary,
  EventAlbum,
} from "@sharrifna/shared";

interface EventIntelligenceHubProps {
  eventId: string;
  onNavigateTab?: (tabId: string) => void;
}

export function EventIntelligenceHub({ eventId, onNavigateTab }: EventIntelligenceHubProps) {
  const { locale } = useDirection();
  const [activeSection, setActiveSection] = useState<"advisor" | "assistant" | "team" | "post_event">("advisor");
  const [isLoading, setIsLoading] = useState(true);

  // Data states
  const [assessment, setAssessment] = useState<EventRiskAssessment | null>(null);
  const [teamWorkload, setTeamWorkload] = useState<TeamWorkloadOverview | null>(null);
  const [postEvent, setPostEvent] = useState<PostEventSummary | null>(null);
  const [feedback, setFeedback] = useState<EventFeedbackSummary | null>(null);
  const [album, setAlbum] = useState<EventAlbum | null>(null);

  // Assistant Chat states
  const [queryInput, setQueryInput] = useState("");
  const [isQuerying, setIsQuerying] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ sender: "user" | "assistant"; text: string; dataPoints?: any; sources?: string[] }>>([]);

  // Photo upload state
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const loadAllIntelligence = async () => {
    setIsLoading(true);
    try {
      const [assessRes, teamRes, postRes, feedRes, albRes] = await Promise.all([
        fetch(`/api/v1/events/${eventId}/intelligence/risk-advisor`),
        fetch(`/api/v1/events/${eventId}/team/workload`),
        fetch(`/api/v1/events/${eventId}/post-event/summary`),
        fetch(`/api/v1/events/${eventId}/post-event/feedback`),
        fetch(`/api/v1/events/${eventId}/post-event/album`),
      ]);

      if (assessRes.ok) {
        const j = await assessRes.json();
        setAssessment(j.data);
      }
      if (teamRes.ok) {
        const j = await teamRes.json();
        setTeamWorkload(j.data);
      }
      if (postRes.ok) {
        const j = await postRes.json();
        setPostEvent(j.data);
      }
      if (feedRes.ok) {
        const j = await feedRes.json();
        setFeedback(j.data);
      }
      if (albRes.ok) {
        const j = await albRes.json();
        setAlbum(j.data);
      }
    } catch (err) {
      console.error("Failed to load intelligence data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllIntelligence();
  }, [eventId]);

  const handleSendQuery = async (queryText?: string) => {
    const textToSend = (queryText || queryInput).trim();
    if (!textToSend || isQuerying) return;

    setChatHistory((prev) => [...prev, { sender: "user", text: textToSend }]);
    setQueryInput("");
    setIsQuerying(true);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/intelligence/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: textToSend }),
      });

      if (!res.ok) {
        setChatHistory((prev) => [
          ...prev,
          {
            sender: "assistant",
            text: locale === "ar" ? "تعذر معالجة الطلب في الوقت الحالي." : "Failed to process request at this time.",
          },
        ]);
        return;
      }

      const json = await res.json();
      const data: AssistantResponse = json.data;

      setChatHistory((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: locale === "ar" ? data.answerAr : data.answerEn,
          dataPoints: data.dataPoints,
          sources: data.groundedSources,
        },
      ]);
    } catch {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: locale === "ar" ? "حدث خطأ في الاتصال بخدمة المساعد." : "Connection error while reaching assistant.",
        },
      ]);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoUrl.trim() || isUploadingPhoto) return;

    setIsUploadingPhoto(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/post-event/album`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photos: [{ url: newPhotoUrl.trim(), caption: newPhotoCaption.trim() || undefined }],
        }),
      });

      if (res.ok) {
        setNewPhotoUrl("");
        setNewPhotoCaption("");
        const albRes = await fetch(`/api/v1/events/${eventId}/post-event/album`);
        if (albRes.ok) {
          const j = await albRes.json();
          setAlbum(j.data);
        }
      }
    } catch (err) {
      console.error("Failed to add photo", err);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <RefreshCw className="w-8 h-8 text-[#BC9368] animate-spin" />
        <p className="text-sm text-[#D4D0CD]">
          {locale === "ar" ? "جاري تحليل بيانات العمليات والجاهزية..." : "Analyzing operational intelligence..."}
        </p>
      </div>
    );
  }

  const quickPrompts = [
    { ar: "ما هو ملخص الميزانية والمصروفات؟", en: "What is my budget and expense summary?" },
    { ar: "كم عدد الضيوف المؤكدين وحالة المقاعد؟", en: "How many guests confirmed and seating status?" },
    { ar: "ما هي المهام المتأخرة والحرجة؟", en: "What tasks are overdue and critical?" },
    { ar: "ما هي حالة عقود الموردين؟", en: "What is the status of vendor contracts?" },
    { ar: "كيف هو الجدول الزمني للفعالية؟", en: "What does the event schedule look like?" },
    { ar: "هل الفعالية جاهزة وما هي أهم المخاطر؟", en: "Is the event ready and what are the top risks?" },
  ];

  return (
    <div className="space-y-6 text-start">
      {/* Top Readiness Score Card */}
      {assessment && (
        <Card className="border-[#BC9368]/30 bg-gradient-to-r from-[#252322] to-[#1B1B1B]">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-[#BC9368]" />
                  <span className="text-xs uppercase font-mono tracking-wider text-[#BC9368]">
                    {locale === "ar" ? "محرك الجاهزية التشغيلية" : "Operational Readiness Engine"}
                  </span>
                  <Badge
                    className={
                      assessment.readinessGrade === "READY"
                        ? "bg-emerald-900/60 text-emerald-300 border-emerald-500/30"
                        : assessment.readinessGrade === "NEEDS_ATTENTION"
                        ? "bg-amber-900/60 text-amber-300 border-amber-500/30"
                        : "bg-red-900/60 text-red-300 border-red-500/30"
                    }
                  >
                    {assessment.readinessGrade === "READY"
                      ? locale === "ar" ? "جاهزة للتنفيذ" : "READY"
                      : assessment.readinessGrade === "NEEDS_ATTENTION"
                      ? locale === "ar" ? "تحتاج اهتماماً" : "NEEDS ATTENTION"
                      : locale === "ar" ? "مخاطر حرجة" : "HIGH RISK"}
                  </Badge>
                </div>
                <h2 className="text-xl font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "مؤشر صحة وجاهزية الفعالية" : "Event Health & Readiness Score"}
                </h2>
                <p className="text-xs text-[#D4D0CD]">
                  {locale === "ar"
                    ? `تم تدقيق 6 مسارات تشغيلية: الميزانية، الجدول، المهام، الموردين، الطاولات، والتسجيل.`
                    : `Audited across 6 operational vectors: budget, timeline, tasks, vendors, seating, and registration.`}
                </p>
              </div>

              {/* Score Dial */}
              <div className="flex items-center gap-6 shrink-0">
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#BC9368] font-mono">
                    {assessment.readinessScore}%
                  </div>
                  <div className="text-[10px] text-[#A9A5A1] uppercase tracking-wider">
                    {locale === "ar" ? "معدل الجاهزية" : "Readiness"}
                  </div>
                </div>

                <div className="h-12 w-px bg-[#5A5759]/30" />

                <div className="flex items-center gap-3 text-xs">
                  <div className="text-center">
                    <div className="font-bold text-red-400 font-mono">{assessment.criticalRisksCount}</div>
                    <div className="text-[10px] text-[#A9A5A1]">{locale === "ar" ? "حرجة" : "Critical"}</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-amber-400 font-mono">{assessment.warningRisksCount}</div>
                    <div className="text-[10px] text-[#A9A5A1]">{locale === "ar" ? "تحذيرات" : "Warnings"}</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-emerald-400 font-mono">
                      {assessment.totalRisksCount === 0 ? "0" : assessment.infoRisksCount}
                    </div>
                    <div className="text-[10px] text-[#A9A5A1]">{locale === "ar" ? "ملاحظات" : "Notices"}</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sub-navigation tabs */}
      <div className="flex items-center gap-2 border-b border-[#5A5759]/30 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveSection("advisor")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
            activeSection === "advisor"
              ? "bg-[#252322] border border-[#BC9368] text-[#FFFFFF]"
              : "text-[#D4D0CD] hover:bg-[#252322]/50 hover:text-[#FFFFFF]"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "مستشار المخاطر والتوصيات" : "Risk Advisor & Actions"}</span>
        </button>

        <button
          onClick={() => setActiveSection("assistant")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
            activeSection === "assistant"
              ? "bg-[#252322] border border-[#BC9368] text-[#FFFFFF]"
              : "text-[#D4D0CD] hover:bg-[#252322]/50 hover:text-[#FFFFFF]"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "مساعد الفعالية المعتمد" : "My Event Assistant"}</span>
        </button>

        <button
          onClick={() => setActiveSection("team")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
            activeSection === "team"
              ? "bg-[#252322] border border-[#BC9368] text-[#FFFFFF]"
              : "text-[#D4D0CD] hover:bg-[#252322]/50 hover:text-[#FFFFFF]"
          }`}
        >
          <Users className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "منسق الفريق والأعباء" : "Team Workload"}</span>
        </button>

        <button
          onClick={() => setActiveSection("post_event")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
            activeSection === "post_event"
              ? "bg-[#252322] border border-[#BC9368] text-[#FFFFFF]"
              : "text-[#D4D0CD] hover:bg-[#252322]/50 hover:text-[#FFFFFF]"
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "عمليات ما بعد الفعالية والألبوم" : "Post-Event & Album"}</span>
        </button>
      </div>

      {/* SECTION 1: RISK ADVISOR & RECOMMENDATIONS */}
      {activeSection === "advisor" && assessment && (
        <div className="space-y-6">
          {/* Actionable Recommendations */}
          {assessment.recommendations.length > 0 && (
            <Card className="border-amber-500/20 bg-amber-950/10">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold text-amber-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>{locale === "ar" ? "إجراءات مقترحة لرفع الجاهزية" : "Prioritized Action Plan"}</span>
                </CardTitle>
                <CardDescription className="text-xs text-[#D4D0CD]">
                  {locale === "ar"
                    ? "خطوات عملية محددة بناءً على السجلات الفعلية لتجاوز المخاطر المكتشفة"
                    : "Deterministic steps derived from persisted data to resolve operational risks"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {assessment.recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/20 gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#FFFFFF] flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-[#252322] text-[#BC9368] text-[10px] flex items-center justify-center font-mono font-bold">
                          {rec.priority}
                        </span>
                        <span>{locale === "ar" ? rec.titleAr : rec.titleEn}</span>
                      </div>
                      <p className="text-[11px] text-[#D4D0CD] ps-6">
                        {locale === "ar" ? rec.actionAr : rec.actionEn}
                      </p>
                    </div>

                    {onNavigateTab && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onNavigateTab(rec.targetTab)}
                        className="text-xs border-[#BC9368]/40 hover:bg-[#BC9368]/10 shrink-0 self-end sm:self-auto"
                      >
                        <span>{locale === "ar" ? "الانتقال للضبط" : "Fix in Tab"}</span>
                        <ArrowRight className="w-3.5 h-3.5 ms-1.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Risk Details List */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-[#FFFFFF] flex items-center justify-between">
                <span>{locale === "ar" ? "المخاطر والتنبيهات المكتشفة" : "Identified Risks & Alerts"}</span>
                <span className="text-xs font-normal text-[#A9A5A1] font-mono">
                  {assessment.risks.length} {locale === "ar" ? "عنصر" : "items"}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {assessment.risks.length === 0 ? (
                <div className="text-center py-8 text-[#A9A5A1] text-xs">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  <p>{locale === "ar" ? "لا توجد أي مخاطر تشغيلية مكتشفة حالياً. الفعالية في وضع ممتاز!" : "Zero operational risks detected. Event status is healthy!"}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {assessment.risks.map((risk) => (
                    <div
                      key={risk.id}
                      className="p-3.5 rounded-xl bg-[#252322] border border-[#5A5759]/30 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[#FFFFFF]">
                          {locale === "ar" ? risk.titleAr : risk.titleEn}
                        </span>
                        <Badge
                          className={
                            risk.severity === "CRITICAL"
                              ? "bg-red-900/50 text-red-300 border-red-500/30 text-[10px]"
                              : risk.severity === "WARNING"
                              ? "bg-amber-900/50 text-amber-300 border-amber-500/30 text-[10px]"
                              : "bg-blue-900/50 text-blue-300 border-blue-500/30 text-[10px]"
                          }
                        >
                          {risk.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#D4D0CD]">
                        {locale === "ar" ? risk.descriptionAr : risk.descriptionEn}
                      </p>
                      <div className="text-[11px] text-[#BC9368] bg-[#1B1B1B] p-2 rounded-lg border border-[#BC9368]/20 flex items-center justify-between">
                        <span>{locale === "ar" ? risk.recommendationAr : risk.recommendationEn}</span>
                        {onNavigateTab && (
                          <button
                            onClick={() => onNavigateTab(risk.targetTab)}
                            className="text-[#BC9368] hover:underline font-semibold shrink-0 ms-2"
                          >
                            {locale === "ar" ? "فتح القسم" : "Open"} &rarr;
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* SECTION 2: MY EVENT ASSISTANT */}
      {activeSection === "assistant" && (
        <Card className="border-[#BC9368]/20">
          <CardHeader className="pb-3 border-b border-[#5A5759]/30">
            <CardTitle className="text-sm font-bold text-[#FFFFFF] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#BC9368]" />
                <span>{locale === "ar" ? "مساعد الفعالية المعتمد (بدون افتراضات)" : "My Event Assistant (Zero Hallucination)"}</span>
              </div>
              <Badge variant="gold" className="text-[10px] font-mono text-[#BC9368] border-[#BC9368]/30">
                100% Grounded in Truth
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? "اسأل أي سؤال عن ميزانيتك، ضيوفك، مهامك، مورديك أو جدولك الزمني وسيجيبك بدقة مستنداً لسجلات قاعدة البيانات فقط."
                : "Ask any question about budget, guests, tasks, vendors or timeline. Answers are strictly computed from saved rows."}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {/* Quick Prompt Suggestions */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-[#A9A5A1] uppercase font-mono tracking-wider">
                {locale === "ar" ? "أسئلة سريعة مقترحة:" : "Suggested Inquiries:"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendQuery(locale === "ar" ? p.ar : p.en)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-[#252322] border border-[#5A5759]/30 text-[#D4D0CD] hover:border-[#BC9368] hover:text-[#FFFFFF] transition-all"
                  >
                    {locale === "ar" ? p.ar : p.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat History View */}
            <div className="min-h-[220px] max-h-[360px] overflow-y-auto space-y-3 p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              {chatHistory.length === 0 ? (
                <div className="text-center py-12 text-[#A9A5A1] text-xs">
                  <MessageSquare className="w-8 h-8 text-[#ABA49D] mx-auto mb-2 opacity-50" />
                  <p>{locale === "ar" ? "اطرح استفسارك أو اختر سؤالاً من الأسئلة السريعة أعلاه." : "Ask an inquiry or click one of the suggested prompts above."}</p>
                </div>
              ) : (
                chatHistory.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] p-3 rounded-xl text-xs leading-relaxed ${
                        msg.sender === "user"
                          ? "bg-[#BC9368] text-[#1B1B1B] font-medium"
                          : "bg-[#252322] text-[#FFFFFF] border border-[#5A5759]/40"
                      }`}
                    >
                      <p>{msg.text}</p>
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-[#5A5759]/30 flex items-center gap-1.5 text-[10px] text-[#A9A5A1]">
                          <span>{locale === "ar" ? "المصادر المعتمدة:" : "Grounded Sources:"}</span>
                          <span className="font-mono text-[#BC9368]">{msg.sources.join(", ")}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              {isQuerying && (
                <div className="flex items-center gap-2 text-xs text-[#BC9368]">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>{locale === "ar" ? "جاري استخراج الإجابة وتدقيقها من قاعدة البيانات..." : "Extracting and grounding factual response..."}</span>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendQuery();
              }}
              className="flex items-center gap-2"
            >
              <Input
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder={
                  locale === "ar"
                    ? "اكتب سؤالك هنا (مثال: كم تبقى من الميزانية؟ أو ما هي المهام المتأخرة؟)..."
                    : "Ask about your event (e.g., What is my remaining budget? Or list overdue tasks)..."
                }
                className="text-xs"
                disabled={isQuerying}
              />
              <Button type="submit" size="sm" disabled={!queryInput.trim() || isQuerying}>
                <Send className="w-3.5 h-3.5" />
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* SECTION 3: TEAM WORKLOAD */}
      {activeSection === "team" && teamWorkload && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Card className="bg-[#252322]">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold font-mono text-[#FFFFFF]">{teamWorkload.totalTasks}</div>
                <div className="text-xs text-[#A9A5A1]">{locale === "ar" ? "إجمالي المهام" : "Total Tasks"}</div>
              </CardContent>
            </Card>
            <Card className="bg-[#252322]">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold font-mono text-emerald-400">
                  {teamWorkload.overallCompletionPercentage}%
                </div>
                <div className="text-xs text-[#A9A5A1]">{locale === "ar" ? "نسبة إنجاز المهام" : "Overall Completion"}</div>
              </CardContent>
            </Card>
            <Card className="bg-[#252322]">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold font-mono text-amber-400">{teamWorkload.unassignedTasksCount}</div>
                <div className="text-xs text-[#A9A5A1]">{locale === "ar" ? "مهام بدون مسؤول" : "Unassigned Tasks"}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-[#FFFFFF]">
                {locale === "ar" ? "توزيع المهام حسب أعضاء الفريق" : "Team Member Workload Distribution"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {teamWorkload.members.length === 0 ? (
                <div className="text-center py-6 text-xs text-[#A9A5A1]">
                  {locale === "ar" ? "لم يتم تسجيل أي أعضاء في المنظمة بعد." : "No organization members registered yet."}
                </div>
              ) : (
                <div className="space-y-3">
                  {teamWorkload.members.map((m) => (
                    <div
                      key={m.userId}
                      className="p-3.5 rounded-xl bg-[#252322] border border-[#5A5759]/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#FFFFFF] flex items-center gap-2">
                          <span>{m.name}</span>
                          <span className="text-[10px] font-mono text-[#BC9368] bg-[#1B1B1B] px-2 py-0.5 rounded border border-[#BC9368]/20">
                            {m.role}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#A9A5A1]">{m.email}</p>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-mono shrink-0">
                        <div className="text-center">
                          <div className="font-bold text-[#FFFFFF]">{m.assignedTasksCount}</div>
                          <div className="text-[9px] text-[#A9A5A1]">{locale === "ar" ? "مسندة" : "Assigned"}</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-emerald-400">{m.completedTasksCount}</div>
                          <div className="text-[9px] text-[#A9A5A1]">{locale === "ar" ? "منجزة" : "Done"}</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-amber-400">{m.inProgressTasksCount}</div>
                          <div className="text-[9px] text-[#A9A5A1]">{locale === "ar" ? "قيد التنفيذ" : "Active"}</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-red-400">{m.overdueTasksCount}</div>
                          <div className="text-[9px] text-[#A9A5A1]">{locale === "ar" ? "متأخرة" : "Overdue"}</div>
                        </div>
                        <div className="text-center border-s border-[#5A5759]/30 ps-3">
                          <div className="font-bold text-[#BC9368]">{m.completionPercentage}%</div>
                          <div className="text-[9px] text-[#A9A5A1]">{locale === "ar" ? "الإنجاز" : "Rate"}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* SECTION 4: POST-EVENT OPERATIONS & ALBUM */}
      {activeSection === "post_event" && (
        <div className="space-y-6">
          {/* Post Event Analytics */}
          {postEvent && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="bg-[#252322]">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold font-mono text-emerald-400">
                    {postEvent.attendanceRatePercentage}%
                  </div>
                  <div className="text-xs text-[#A9A5A1]">{locale === "ar" ? "نسبة الحضور الفعلي" : "Attendance Yield"}</div>
                  <div className="text-[10px] text-[#D4D0CD] mt-1 font-mono">
                    {postEvent.checkedInHeadcount} / {postEvent.expectedHeadcount}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#252322]">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold font-mono text-amber-400">{postEvent.noShowCount}</div>
                  <div className="text-xs text-[#A9A5A1]">{locale === "ar" ? "المتغيبين (No-Shows)" : "No-Shows"}</div>
                  <div className="text-[10px] text-[#D4D0CD] mt-1 font-mono">
                    {postEvent.expectedHeadcount > 0
                      ? Math.round((postEvent.noShowCount / postEvent.expectedHeadcount) * 100)
                      : 0}
                    %
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#252322]">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold font-mono text-[#FFFFFF]">
                    {(postEvent.totalBudgetActualMinor / 100).toLocaleString()}
                  </div>
                  <div className="text-xs text-[#A9A5A1]">{locale === "ar" ? "المصروفات الفعلية (ر.س)" : "Actual Spend (SAR)"}</div>
                  <div className="text-[10px] text-[#D4D0CD] mt-1">
                    {postEvent.isBudgetOverrun
                      ? locale === "ar" ? "تجاوز للميزانية" : "Over Budget"
                      : locale === "ar" ? "ضمن الميزانية" : "Within Budget"}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#252322]">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold font-mono text-[#BC9368] flex items-center justify-center gap-1">
                    <Star className="w-5 h-5 fill-[#BC9368] text-[#BC9368]" />
                    <span>{postEvent.averageFeedbackRating || "—"}</span>
                  </div>
                  <div className="text-xs text-[#A9A5A1]">{locale === "ar" ? "تقييم الحضور" : "Attendee Rating"}</div>
                  <div className="text-[10px] text-[#D4D0CD] mt-1 font-mono">
                    {postEvent.feedbackResponsesCount} {locale === "ar" ? "تقييم" : "reviews"}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Attendee Feedback & Satisfaction */}
          {feedback && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold text-[#FFFFFF] flex items-center justify-between">
                  <span>{locale === "ar" ? "استطلاعات وآراء الحضور" : "Attendee Feedback & Satisfaction"}</span>
                  <Badge variant="gold" className="text-xs text-[#BC9368] border-[#BC9368]/30">
                    {feedback.totalResponses} {locale === "ar" ? "مشاركة" : "responses"}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {feedback.totalResponses === 0 ? (
                  <div className="text-center py-6 text-xs text-[#A9A5A1]">
                    {locale === "ar" ? "لم يتم استلام أي تقييمات حضور حتى الآن." : "No attendee feedback submitted yet."}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-5 gap-2 p-3 bg-[#1B1B1B] rounded-xl text-center text-xs">
                      {[5, 4, 3, 2, 1].map((star) => (
                        <div key={star} className="space-y-1">
                          <div className="text-[#BC9368] font-bold flex items-center justify-center gap-0.5">
                            <span>{star}</span>
                            <Star className="w-3 h-3 fill-[#BC9368]" />
                          </div>
                          <div className="font-mono text-sm font-semibold text-[#FFFFFF]">
                            {(feedback.ratingDistribution as any)[star] || 0}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 mt-3">
                      {feedback.feedbackItems.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-lg bg-[#252322] border border-[#5A5759]/20 flex items-start justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#FFFFFF]">{item.attendeeName || (locale === "ar" ? "ضيف" : "Guest")}</span>
                              <div className="flex items-center gap-0.5">
                                {Array.from({ length: item.rating }).map((_, idx) => (
                                  <Star key={idx} className="w-3 h-3 fill-[#BC9368] text-[#BC9368]" />
                                ))}
                              </div>
                            </div>
                            {item.comment && <p className="text-[#D4D0CD]">{item.comment}</p>}
                          </div>
                          <span className="text-[10px] text-[#A9A5A1] font-mono shrink-0">
                            {new Date(item.createdAt).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Digital Memory Album */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-[#FFFFFF] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#BC9368]" />
                  <span>{album?.title || (locale === "ar" ? "ألبوم ذكريات الفعالية" : "Digital Memory Album")}</span>
                </div>
                <Badge variant="gold" className="text-xs text-[#BC9368] border-[#BC9368]/30">
                  {album?.photos.length || 0} {locale === "ar" ? "صورة" : "photos"}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "توثيق لحظات الفعالية ومشاركتها مع الحضور بعد انتهاء الحفل"
                  : "Preserve and share post-event moments with attendees securely"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add Photo Form */}
              <form onSubmit={handleAddPhoto} className="flex flex-col sm:flex-row gap-2">
                <Input
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder={locale === "ar" ? "رابط الصورة (URL)..." : "Photo URL (https://...)..."}
                  className="text-xs flex-1"
                  disabled={isUploadingPhoto}
                />
                <Input
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                  placeholder={locale === "ar" ? "تعليق أو وصف اختياري..." : "Optional caption..."}
                  className="text-xs sm:w-48"
                  disabled={isUploadingPhoto}
                />
                <Button type="submit" size="sm" disabled={!newPhotoUrl.trim() || isUploadingPhoto}>
                  <span>{locale === "ar" ? "إضافة للألبوم" : "Add Photo"}</span>
                </Button>
              </form>

              {/* Photo Gallery Grid */}
              {album && album.photos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {album.photos.map((p) => (
                    <div
                      key={p.id}
                      className="group relative rounded-xl overflow-hidden border border-[#5A5759]/30 bg-[#1B1B1B] aspect-square flex flex-col justify-end p-2.5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.url}
                        alt={p.caption || "Event memory"}
                        className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1B1B1B] via-transparent to-transparent opacity-80" />
                      <div className="relative z-10 space-y-0.5">
                        {p.caption && (
                          <p className="text-[11px] font-semibold text-[#FFFFFF] line-clamp-1">{p.caption}</p>
                        )}
                        <span className="text-[9px] text-[#A9A5A1] block font-mono">{p.uploaderName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-[#A9A5A1]">
                  {locale === "ar" ? "لم تتم إضافة أي صور في الألبوم بعد." : "No photos uploaded to this album yet."}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
