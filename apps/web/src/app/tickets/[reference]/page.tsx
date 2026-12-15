"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, StatusBadge } from "@sharrifna/ui";
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  CheckCircle,
  Globe,
  Share2,
  AlertCircle,
  Sparkles,
  Loader2,
  ShieldCheck,
  Printer,
  Copy,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";

export default function PublicTicketViewPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = use(params);
  const { locale, setLocale } = useDirection();
  const [ticket, setTicket] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    async function loadTicket() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/v1/public/tickets/${reference}`);
        if (!res.ok) {
          setError(
            locale === "ar"
              ? "لم يتم العثور على التذكرة أو أن رمز المرجع غير صحيح."
              : "Ticket not found or invalid reference."
          );
          return;
        }
        const json = await res.json();
        setTicket(json.data);
      } catch (err: any) {
        setError(err.message || (locale === "ar" ? "فشل تحميل التذكرة" : "Failed to load ticket"));
      } finally {
        setIsLoading(false);
      }
    }
    loadTicket();
  }, [reference, locale]);

  const handleCopyReference = () => {
    if (!ticket?.publicReference) return;
    navigator.clipboard.writeText(ticket.publicReference);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
          <p className="text-xs text-[#D4D0CD]">
            {locale === "ar" ? "جارٍ جلب بطاقة الدخول المعتمدة..." : "Loading Verified Admission Pass..."}
          </p>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#252322] border border-[#FF3B30]/40 rounded-2xl p-6 text-center space-y-3 shadow-2xl">
          <AlertCircle className="w-10 h-10 text-[#FF3B30] mx-auto" />
          <h2 className="text-base font-bold text-[#FFFFFF]">
            {locale === "ar" ? "التذكرة غير موجودة" : "Ticket Not Found"}
          </h2>
          <p className="text-xs text-[#D4D0CD] leading-relaxed">{error}</p>
        </div>
      </div>
    );
  }

  // Extract display code from direct field or fallback to parsed qrPayload
  let displayCode = ticket.displayCode || "";
  if (!displayCode && ticket.qrPayload) {
    try {
      const parsed = JSON.parse(ticket.qrPayload);
      displayCode = parsed.displayCode || "";
    } catch {
      // raw string fallback
    }
  }

  const hasQrCode = Boolean(ticket.qrCodeSvg);
  const isLegacyNonRecoverable = ticket.qrPayloadType === "LEGACY_NON_RECOVERABLE";

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <header className="w-full border-b border-[#5A5759]/30 bg-[#0C0A0A]/90 p-4 sticky top-0 z-30 print:hidden">
        <div className="max-w-xl mx-auto flex justify-between items-center">
          <BrandLogo variant="horizontal" width={130} height={34} />
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="p-1.5 rounded-lg bg-[#252322] border border-[#5A5759]/40 text-[#D4D0CD] hover:text-[#FFFFFF] transition-colors"
              title={locale === "ar" ? "طباعة التذكرة" : "Print Ticket"}
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
              className="text-xs text-[#D4D0CD] bg-[#252322] border border-[#5A5759]/40 px-2.5 py-1 rounded-lg hover:text-[#FFFFFF] transition-colors"
            >
              {locale === "ar" ? "English" : "العربية"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-md w-full mx-auto p-4 py-8 space-y-6 text-start">
        {/* Luxury E-Ticket Pass Card */}
        <div className="rounded-3xl bg-[#252322] border border-[#BC9368]/60 shadow-[0_12px_40px_rgba(0,0,0,0.7)] overflow-hidden">
          {/* Ticket Header */}
          <div className="p-6 bg-gradient-to-b from-[#0C0A0A] to-[#252322] border-b border-[#5A5759]/30 text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <StatusBadge status={ticket.status || "VALID"} locale={locale} />
              <span className="text-[10px] font-mono text-[#BC9368] bg-[#1B1B1B] px-2 py-0.5 rounded border border-[#BC9368]/30">
                128-BIT SECURE
              </span>
            </div>
            <h1 className="text-xl font-bold text-[#FFFFFF] font-arabic">{ticket.event?.name}</h1>
            <p className="text-xs font-mono text-[#BC9368]">{ticket.ticketType?.name}</p>
          </div>

          {/* Ticket Body */}
          <div className="p-6 space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              <span className="text-[#ABA49D] block mb-0.5">{locale === "ar" ? "اسم حامل التذكرة" : "Ticket Holder"}</span>
              <span className="text-sm font-bold text-[#FFFFFF]">{ticket.holderName}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <span className="text-[#ABA49D] block mb-0.5">{locale === "ar" ? "رقم المرجع (128-bit)" : "Reference"}</span>
                <span className="font-mono text-[10px] text-[#BC9368] break-all">{ticket.publicReference}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <span className="text-[#ABA49D] block mb-0.5">{locale === "ar" ? "رقم الطلب" : "Order Ref"}</span>
                <span className="font-mono text-[10px] text-[#FFFFFF] break-all">{ticket.order?.publicReference || "DIRECT"}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#5A5759]/20">
              <div className="flex items-center gap-2 text-[#D4D0CD]">
                <Calendar className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{ticket.event?.startDateTime ? new Date(ticket.event.startDateTime).toLocaleString(locale === "ar" ? "ar-SA" : "en-US") : "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-[#D4D0CD]">
                <MapPin className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{ticket.event?.venueName || "—"}</span>
              </div>
            </div>

            {/* Numbered Seating Assignment Badge */}
            {ticket.seatAssignment && (
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#252322] to-[#1B1B1B] border-2 border-[#BC9368] shadow-lg space-y-3">
                <div className="flex items-center justify-between border-b border-[#BC9368]/30 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#BC9368] animate-pulse" />
                    <span className="text-xs font-bold text-[#FFFFFF]">
                      {locale === "ar" ? "المقعد المخصص والمدرج" : "Reserved Seat Assignment"}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#BC9368]/20 text-[#BC9368] border border-[#BC9368]/40">
                    {ticket.seatAssignment.category}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-[#0C0A0A] border border-[#5A5759]/40">
                    <span className="text-[10px] text-[#ABA49D] block">{locale === "ar" ? "المنطقة / المدرج" : "Section"}</span>
                    <span className="text-xs font-bold text-[#BC9368] truncate block">
                      {locale === "ar" ? ticket.seatAssignment.sectionNameAr : (ticket.seatAssignment.sectionNameEn || ticket.seatAssignment.sectionNameAr)}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-[#0C0A0A] border border-[#5A5759]/40">
                    <span className="text-[10px] text-[#ABA49D] block">{locale === "ar" ? "الصف" : "Row"}</span>
                    <span className="text-sm font-extrabold text-[#FFFFFF]">{ticket.seatAssignment.rowLabel}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-[#0C0A0A] border border-[#5A5759]/40">
                    <span className="text-[10px] text-[#ABA49D] block">{locale === "ar" ? "رقم المقعد" : "Seat"}</span>
                    <span className="text-sm font-extrabold text-[#BC9368]">{ticket.seatAssignment.seatNumber}</span>
                  </div>
                </div>

                {ticket.seatAssignment.assignedGateName && (
                  <div className="flex items-center justify-between text-[11px] px-3 py-1.5 rounded-lg bg-[#0C0A0A]/60 border border-[#BC9368]/20">
                    <span className="text-[#D4D0CD]">{locale === "ar" ? "بوابة الدخول المخصصة لهذا المقعد:" : "Designated Gate:"}</span>
                    <span className="font-bold text-[#BC9368]">{ticket.seatAssignment.assignedGateName}</span>
                  </div>
                )}
              </div>
            )}

            {/* Verified Digital Admission Card */}
            <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/40 text-center space-y-4">
              <div className="flex items-center justify-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#BC9368]" />
                <h3 className="text-sm font-bold text-[#FFFFFF] font-arabic">
                  {locale === "ar" ? "تصريح الدخول الرقمي المعتمد" : "Verified Digital Admission Pass"}
                </h3>
              </div>

              {hasQrCode ? (
                <>
                  <p className="text-[11px] text-[#D4D0CD]">
                    {locale === "ar"
                      ? "امسح رمز QR عند بوابة الدخول للتحقق الفوري المشفر"
                      : "Scan QR code at event gate for cryptographically verified admission"}
                  </p>

                  {/* Authentic SVG QR Code rendered server-side from recovered credential */}
                  <div className="flex justify-center my-3">
                    <div
                      className="w-52 h-52 p-3 bg-white rounded-2xl shadow-xl flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                      dangerouslySetInnerHTML={{ __html: ticket.qrCodeSvg }}
                    />
                  </div>

                  {/* Gate display code operational fallback */}
                  {displayCode && (
                    <div className="p-3.5 rounded-xl bg-[#0C0A0A] border border-[#BC9368]/50 space-y-1 shadow-inner">
                      <span className="text-[10px] uppercase tracking-wider text-[#BC9368] font-bold block">
                        {locale === "ar" ? "رمز التحضير للبوابات (Gate Display Code)" : "Gate Admission Display Code"}
                      </span>
                      <div className="font-mono text-xl font-extrabold text-[#FFFFFF] tracking-widest py-0.5 select-all">
                        {displayCode}
                      </div>
                      <span className="text-[10px] text-[#ABA49D] block">
                        {locale === "ar"
                          ? "رمز التحقق اليدوي الاحتياطي في حال تعذر المسح الضوئي"
                          : "Manual fallback code if optical scanning is unavailable"}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#BC9368]/15 border border-[#BC9368]/30 flex items-center justify-center text-[#BC9368]">
                    <ShieldCheck className="w-8 h-8" />
                  </div>

                  {isLegacyNonRecoverable && (
                    <div className="p-2.5 rounded-xl bg-[#FF9500]/10 border border-[#FF9500]/30 text-start space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#FF9500]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{locale === "ar" ? "تذكرة بنظام سابق" : "Legacy Pass Format"}</span>
                      </div>
                      <p className="text-[11px] text-[#D4D0CD]">
                        {locale === "ar"
                          ? "صادرة بدون تشفير استرجاعي. يرجى إبراز رمز التحضير اليدوي أدناه لحارس البوابة."
                          : "Issued prior to recoverable encryption. Please present the gate display code below."}
                      </p>
                    </div>
                  )}

                  {displayCode ? (
                    <div className="p-4 rounded-xl bg-[#0C0A0A] border border-[#BC9368]/50 space-y-1.5 shadow-inner">
                      <span className="text-[10px] uppercase tracking-wider text-[#BC9368] font-bold block">
                        {locale === "ar" ? "رمز التحضير للبوابات (Gate Display Code)" : "Gate Admission Display Code"}
                      </span>
                      <div className="font-mono text-2xl font-extrabold text-[#FFFFFF] tracking-widest py-1 select-all">
                        {displayCode}
                      </div>
                      <span className="text-[10px] text-[#ABA49D] block">
                        {locale === "ar"
                          ? "أبرز هذا الرمز لموظف البوابة للتحضير الفوري"
                          : "Present this code to gate staff for instant check-in"}
                      </span>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#0C0A0A] border border-[#5A5759]/40 space-y-1">
                      <span className="text-[10px] text-[#ABA49D] block">
                        {locale === "ar" ? "رقم المرجع الإلكتروني:" : "Digital Reference:"}
                      </span>
                      <div className="font-mono text-xs font-bold text-[#BC9368] break-all select-all">
                        {ticket.publicReference}
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#34C759]">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>
                  {locale === "ar"
                    ? "حالة التصريح: صالح ونشط في سجلات الفعالية"
                    : "Credential Status: Active & Valid for Admission"}
                </span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 pt-2 print:hidden">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCopyReference}
                className="w-full text-xs"
              >
                <Copy className="w-3.5 h-3.5 me-1.5" />
                <span>
                  {isCopied
                    ? locale === "ar"
                      ? "تم نسخ المرجع!"
                      : "Reference Copied!"
                    : locale === "ar"
                    ? "نسخ رقم التذكرة"
                    : "Copy Reference"}
                </span>
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => window.print()}
                className="w-full text-xs font-bold bg-[#BC9368] text-[#0C0A0A]"
              >
                <Printer className="w-3.5 h-3.5 me-1.5" />
                <span>{locale === "ar" ? "طباعة / حفظ" : "Print / Save"}</span>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}