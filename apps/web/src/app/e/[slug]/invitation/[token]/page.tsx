"use client";

import React, { useEffect, useState, use } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from "@sharrifna/ui";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  Sparkles,
  Users,
  AlertCircle,
  Globe,
  Share2,
} from "lucide-react";

interface PublicInvitationPageProps {
  params: Promise<{ slug: string; token: string }>;
}

export default function PublicInvitationPage({ params }: PublicInvitationPageProps) {
  const { slug, token } = use(params);
  const { locale, setLocale, direction } = useDirection();

  const [invitationData, setInvitationData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [statusDecision, setStatusDecision] = useState<"CONFIRMED" | "DECLINED" | null>(null);
  const [companionsCount, setCompanionsCount] = useState<number>(0);
  const [companionNames, setCompanionNames] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRsvp, setSubmittedRsvp] = useState<any>(null);

  useEffect(() => {
    async function loadInvitation() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/v1/public/invitations/${token}`);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          setError(errData.error?.message || "Invalid or revoked invitation link");
          return;
        }
        const json = await res.json();
        const data = json.data;
        setInvitationData(data);

        // Pre-fill existing RSVP if answered
        if (data.guest.rsvpStatus !== "PENDING") {
          setStatusDecision(data.guest.rsvpStatus);
          setCompanionsCount(data.guest.companionsConfirmed || 0);
          if (data.guest.lastRsvp?.companionNames) {
            setCompanionNames(data.guest.lastRsvp.companionNames);
          }
          if (data.guest.lastRsvp?.notes) {
            setNotes(data.guest.lastRsvp.notes);
          }
        }
      } catch (err: any) {
        setError(err.message || "Failed to load invitation");
      } finally {
        setIsLoading(false);
      }
    }
    loadInvitation();
  }, [token]);

  // Adjust companion name inputs
  const handleCompanionCountChange = (count: number) => {
    setCompanionsCount(count);
    const newNames = [...companionNames];
    if (count > newNames.length) {
      while (newNames.length < count) {
        newNames.push("");
      }
    } else {
      newNames.splice(count);
    }
    setCompanionNames(newNames);
  };

  const handleCompanionNameChange = (index: number, val: string) => {
    const updated = [...companionNames];
    updated[index] = val;
    setCompanionNames(updated);
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusDecision) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/v1/public/invitations/${token}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: statusDecision,
          companionsConfirmed: statusDecision === "CONFIRMED" ? companionsCount : 0,
          companionNames: statusDecision === "CONFIRMED" ? companionNames : [],
          notes: notes.trim() || undefined,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setSubmittedRsvp(json.data);
      } else {
        const err = await res.json();
        alert(err.error?.message || "Failed to submit RSVP");
      }
    } catch (err: any) {
      alert(err.message || "Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center">
        <div className="text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
          <p className="text-xs text-[#D4D0CD]">
            {locale === "ar" ? "جارٍ تحضير بطاقة دعوتكم الفاخرة..." : "Loading Your Invitation..."}
          </p>
        </div>
      </div>
    );
  }

  if (error || !invitationData) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#252322] border border-[#FF3B30]/40 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
          <AlertCircle className="w-12 h-12 text-[#FF3B30] mx-auto" />
          <h2 className="text-lg font-bold text-[#FFFFFF]">
            {locale === "ar" ? "تعذّر فتح الدعوة" : "Invitation Not Found"}
          </h2>
          <p className="text-xs text-[#D4D0CD] leading-relaxed">
            {error || (locale === "ar" ? "هذا الرابط غير صالح أو تم إلغاؤه." : "Invalid or revoked link.")}
          </p>
        </div>
      </div>
    );
  }

  const { guest, event } = invitationData;
  const brandColor = event.brand?.primaryColor || "#BC9368";

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      {/* Top Bar with Language Switcher */}
      <header className="w-full border-b border-[#5A5759]/30 bg-[#0C0A0A]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: brandColor }} />
            <span className="text-xs font-bold tracking-widest text-[#FFFFFF]">شَرِّفنا | SHARRIFNA</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
              className="flex items-center gap-1.5 text-xs text-[#D4D0CD] hover:text-[#FFFFFF] bg-[#252322] border border-[#5A5759]/40 px-2.5 py-1 rounded-lg transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{locale === "ar" ? "English" : "العربية"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Luxury Invitation Card */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Render Interactive Invitation if Published */}
        {event.invitation && (
          <div className="rounded-3xl overflow-hidden border border-[#BC9368]/40 shadow-2xl">
            <InvitationRenderer
              event={event}
              brand={event.brand}
              invitation={event.invitation}
              guest={guest}
              onRsvpClick={() => {
                document.getElementById("rsvp-decision-section")?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </div>
        )}

        {/* Personalized Welcome Card */}
        <div className="rounded-3xl bg-[#252322] border border-[#BC9368]/50 shadow-[0_0_30px_rgba(188,147,104,0.1)] overflow-hidden">
          {/* Header Banner */}
          <div className="p-8 sm:p-10 text-center space-y-4 border-b border-[#5A5759]/30 bg-gradient-to-b from-[#1B1B1B] to-[#252322]">
            <span
              className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border"
              style={{ color: brandColor, borderColor: `${brandColor}40`, backgroundColor: `${brandColor}15` }}
            >
              {locale === "ar" ? "دعوة حضور خاصة" : "Personalized Invitation"}
            </span>

            <p className="text-xs text-[#D4D0CD]">
              {locale === "ar" ? "يتشرف الداعي بدعوة الكريم:" : "Cordially invited:"}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] tracking-tight">{guest.name}</h1>

            {guest.accessType === "VIP" && (
              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-[#BC9368]/20 text-[#BC9368] border border-[#BC9368]/30">
                VIP ACCESS
              </span>
            )}
          </div>

          {/* Event Details */}
          <div className="p-6 sm:p-8 space-y-6 text-start">
            <div className="space-y-2 text-center sm:text-start">
              <h2 className="text-xl font-bold text-[#FFFFFF]">{event.name}</h2>
              {event.shortDescription && <p className="text-xs text-[#D4D0CD]">{event.shortDescription}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-start gap-3">
                <Calendar className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#5A5759] block">{locale === "ar" ? "الموعد" : "Date & Time"}</span>
                  <span className="font-semibold text-[#FFFFFF]">
                    {event.startDateTime ? new Date(event.startDateTime).toLocaleString() : "لم يحدد"}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#5A5759] block">{locale === "ar" ? "المكان" : "Venue"}</span>
                  <span className="font-semibold text-[#FFFFFF]">{event.venueName || "لم يحدد"}</span>
                  {event.address && <p className="text-[11px] text-[#D4D0CD] mt-0.5">{event.address}</p>}
                </div>
              </div>
            </div>

            {/* Event Schedule Timeline */}
            {event.schedules && event.schedules.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-3">
                <h3 className="text-xs font-bold text-[#BC9368] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "برنامج المناسبة" : "Event Schedule"}</span>
                </h3>
                <div className="divide-y divide-[#5A5759]/20 text-xs">
                  {event.schedules.map((s: any, idx: number) => (
                    <div key={s.id || idx} className="py-2 flex justify-between items-center">
                      <span className="text-[#FFFFFF]">{s.title}</span>
                      <span className="text-mono text-[#BC9368] text-[11px]">{s.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RSVP Decision Section */}
            <div id="rsvp-decision-section" className="pt-4 border-t border-[#5A5759]/30 space-y-4">
              <div className="text-center sm:text-start">
                <h3 className="text-sm font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "تأكيد الحضور (RSVP)" : "Confirm Attendance (RSVP)"}
                </h3>
                <p className="text-xs text-[#D4D0CD] mt-0.5">
                  {locale === "ar"
                    ? "يرجى تحديد موقفكم من الحضور لمساعدة المنظمين في إتمام الترتيبات."
                    : "Please respond to help organizers prepare arrangements."}
                </p>
              </div>

              {submittedRsvp ? (
                <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#34C759]/50 text-center space-y-3">
                  <CheckCircle className="w-10 h-10 text-[#34C759] mx-auto" />
                  <h4 className="text-sm font-bold text-[#FFFFFF]">
                    {submittedRsvp.status === "CONFIRMED"
                      ? locale === "ar"
                        ? "شَرَّفْتَنا! تم تأكيد حضورك بنجاح"
                        : "Thank you! Attendance confirmed successfully"
                      : locale === "ar"
                      ? "شكراً لتواصلك، نأسف لعدم تمكنك من الحضور"
                      : "Thank you for letting us know"}
                  </h4>
                  <p className="text-xs text-[#D4D0CD]">
                    {submittedRsvp.status === "CONFIRMED" && (
                      <>
                        {locale === "ar" ? "عدد الحضور المسجل:" : "Registered attendees:"}{" "}
                        <span className="text-[#BC9368] font-bold">1 + {submittedRsvp.companionsConfirmed}</span>
                      </>
                    )}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSubmittedRsvp(null)}
                    className="text-xs mt-2"
                  >
                    {locale === "ar" ? "تعديل الرد" : "Update Response"}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmitRsvp} className="space-y-4 text-xs">
                  {/* Status Choice */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setStatusDecision("CONFIRMED")}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                        statusDecision === "CONFIRMED"
                          ? "bg-[#34C759]/15 border-[#34C759] text-[#FFFFFF]"
                          : "bg-[#1B1B1B] border-[#5A5759]/40 text-[#D4D0CD] hover:border-[#34C759]/50"
                      }`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${
                          statusDecision === "CONFIRMED" ? "text-[#34C759]" : "text-[#5A5759]"
                        }`}
                      />
                      <span className="font-bold">{locale === "ar" ? "يشرفني الحضور" : "Accept with Pleasure"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStatusDecision("DECLINED")}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                        statusDecision === "DECLINED"
                          ? "bg-[#FF3B30]/15 border-[#FF3B30] text-[#FFFFFF]"
                          : "bg-[#1B1B1B] border-[#5A5759]/40 text-[#D4D0CD] hover:border-[#FF3B30]/50"
                      }`}
                    >
                      <XCircle
                        className={`w-5 h-5 ${
                          statusDecision === "DECLINED" ? "text-[#FF3B30]" : "text-[#5A5759]"
                        }`}
                      />
                      <span className="font-bold">{locale === "ar" ? "أعتذر عن الحضور" : "Regretfully Decline"}</span>
                    </button>
                  </div>

                  {/* Companions (Only if CONFIRMED and guest.companionsAllowed > 0) */}
                  {statusDecision === "CONFIRMED" && guest.companionsAllowed > 0 && (
                    <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-[#FFFFFF] block">
                            {locale === "ar" ? "المرافقين المسموح بهم" : "Allowed Companions"}
                          </span>
                          <span className="text-[10px] text-[#BC9368]">
                            {locale === "ar"
                              ? `يحق لك اصطحاب حتى ${guest.companionsAllowed} مرافقين`
                              : `Up to ${guest.companionsAllowed} companion(s) allowed`}
                          </span>
                        </div>

                        <select
                          value={companionsCount}
                          onChange={(e) => handleCompanionCountChange(Number(e.target.value))}
                          className="bg-[#252322] border border-[#5A5759]/40 rounded-lg px-3 py-1.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                        >
                          {Array.from({ length: guest.companionsAllowed + 1 }, (_, i) => (
                            <option key={i} value={i}>
                              {i === 0
                                ? locale === "ar"
                                  ? "بدون مرافقين"
                                  : "Just me"
                                : `${i} ${locale === "ar" ? "مرافق" : "Companion(s)"}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Companion Names Inputs */}
                      {companionsCount > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[#5A5759]/20">
                          <label className="text-[11px] text-[#D4D0CD] block">
                            {locale === "ar" ? "أسماء المرافقين:" : "Companion Names:"}
                          </label>
                          {companionNames.map((name, idx) => (
                            <input
                              key={idx}
                              type="text"
                              value={name}
                              onChange={(e) => handleCompanionNameChange(idx, e.target.value)}
                              placeholder={`${locale === "ar" ? "اسم المرافق" : "Companion name"} #${idx + 1}`}
                              className="w-full bg-[#252322] border border-[#5A5759]/40 rounded-lg p-2 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Notes / Special Requests */}
                  {statusDecision && (
                    <div>
                      <label className="block text-[#D4D0CD] mb-1">
                        {locale === "ar" ? "ملاحظات أو تهنئة خاصة (اختياري)" : "Notes or Congratulations (Optional)"}
                      </label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={
                          locale === "ar"
                            ? "اكتب رسالة للداعي أو أي ملاحظات غذائية..."
                            : "Leave a note or dietary requirement..."
                        }
                        className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-xl p-2.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                      />
                    </div>
                  )}

                  {statusDecision && (
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isSubmitting}
                      className="w-full py-3 text-xs font-bold"
                    >
                      {isSubmitting
                        ? locale === "ar"
                          ? "جارٍ إرسال الرد..."
                          : "Submitting..."
                        : locale === "ar"
                        ? "إرسال تأكيد الرد"
                        : "Submit RSVP Response"}
                    </Button>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
