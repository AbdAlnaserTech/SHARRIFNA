"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Card, CardHeader, CardTitle, CardContent, Badge } from "@sharrifna/ui";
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
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";

export default function PublicTicketViewPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = use(params);
  const { locale, setLocale } = useDirection();
  const [ticket, setTicket] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTicket() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/v1/public/tickets/${reference}`);
        if (!res.ok) {
          setError("Ticket not found or invalid reference");
          return;
        }
        const json = await res.json();
        setTicket(json.data);
      } catch (err: any) {
        setError(err.message || "Failed to load ticket");
      } finally {
        setIsLoading(false);
      }
    }
    loadTicket();
  }, [reference]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-[#BC9368] animate-spin" />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#252322] border border-[#FF3B30]/40 rounded-2xl p-6 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-[#FF3B30] mx-auto" />
          <h2 className="text-base font-bold text-[#FFFFFF]">{locale === "ar" ? "التذكرة غير موجودة" : "Ticket Not Found"}</h2>
          <p className="text-xs text-[#D4D0CD]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <header className="w-full border-b border-[#5A5759]/30 bg-[#0C0A0A]/90 p-4">
        <div className="max-w-xl mx-auto flex justify-between items-center">
          <BrandLogo variant="horizontal" width={130} height={34} />
          <button
            onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
            className="text-xs text-[#D4D0CD] bg-[#252322] border border-[#5A5759]/40 px-2 py-1 rounded-lg"
          >
            {locale === "ar" ? "English" : "العربية"}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-md w-full mx-auto p-4 py-8 space-y-6 text-start">
        {/* Luxury E-Ticket Card */}
        <div className="rounded-3xl bg-[#252322] border border-[#BC9368]/50 shadow-2xl overflow-hidden">
          {/* Ticket Header */}
          <div className="p-6 bg-gradient-to-b from-[#0C0A0A] to-[#252322] border-b border-[#5A5759]/30 text-center space-y-2">
            <Badge variant="success">{ticket.status}</Badge>
            <h1 className="text-xl font-bold text-[#FFFFFF]">{ticket.event?.name}</h1>
            <p className="text-xs font-mono text-[#BC9368]">{ticket.ticketType?.name}</p>
          </div>

          {/* Ticket Body */}
          <div className="p-6 space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              <span className="text-[#5A5759] block mb-0.5">{locale === "ar" ? "اسم حامل التذكرة" : "Ticket Holder"}</span>
              <span className="text-sm font-bold text-[#FFFFFF]">{ticket.holderName}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <span className="text-[#5A5759] block mb-0.5">{locale === "ar" ? "رقم التذكرة" : "Ticket Reference"}</span>
                <span className="font-mono text-[11px] text-[#BC9368]">{ticket.publicReference}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <span className="text-[#5A5759] block mb-0.5">{locale === "ar" ? "رقم الطلب" : "Order Reference"}</span>
                <span className="font-mono text-[11px] text-[#FFFFFF]">{ticket.order?.publicReference}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#5A5759]/20">
              <div className="flex items-center gap-2 text-[#D4D0CD]">
                <Calendar className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{ticket.event?.startDateTime ? new Date(ticket.event.startDateTime).toLocaleString() : "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-[#D4D0CD]">
                <MapPin className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{ticket.event?.venueName || "—"}</span>
              </div>
            </div>

            {/* Non-Functional QR Code Placeholder (Phase 5 check-in indicator) */}
            <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 text-center space-y-2">
              <div className="w-32 h-32 mx-auto bg-[#FFFFFF] rounded-xl p-2 flex items-center justify-center">
                {/* SVG QR Code Pattern placeholder */}
                <div className="w-full h-full bg-[#0C0A0A] rounded flex items-center justify-center text-[10px] font-mono text-[#BC9368] text-center p-2">
                  SHARRIFNA PASS
                </div>
              </div>
              <span className="text-[10px] text-[#5A5759] block">
                {locale === "ar"
                  ? "رمز التحضير الرقمي (يتم تفعيله عند بوابات الدخول في Phase 5)"
                  : "Gate Check-in Pass (Operational in Phase 5)"}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
