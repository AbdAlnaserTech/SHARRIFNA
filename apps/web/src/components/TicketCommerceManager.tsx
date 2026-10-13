"use client";

import React, { useState, useEffect } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Card, CardHeader, CardTitle, CardContent, Badge } from "@sharrifna/ui";
import {
  Ticket,
  Plus,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Search,
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  FileText,
  UserCheck,
} from "lucide-react";

interface TicketCommerceManagerProps {
  eventId: string;
}

export function TicketCommerceManager({ eventId }: TicketCommerceManagerProps) {
  const { locale } = useDirection();
  const [subTab, setSubTab] = useState<"TICKETS" | "REGISTRATIONS" | "ORDERS">("TICKETS");

  const [metrics, setMetrics] = useState<any>(null);
  const [ticketTypes, setTicketTypes] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New Ticket Modal State
  const [showAddTicketModal, setShowAddTicketModal] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    name: "",
    description: "",
    priceMinor: 0,
    currency: "SAR",
    capacity: 50,
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [mRes, tRes, rRes, oRes] = await Promise.all([
        fetch(`/api/v1/events/${eventId}/commerce-metrics`),
        fetch(`/api/v1/events/${eventId}/ticket-types`),
        fetch(`/api/v1/events/${eventId}/registrations`),
        fetch(`/api/v1/events/${eventId}/orders`),
      ]);

      if (mRes.ok) setMetrics((await mRes.json()).data);
      if (tRes.ok) setTicketTypes((await tRes.json()).data || []);
      if (rRes.ok) setRegistrations((await rRes.json()).data || []);
      if (oRes.ok) setOrders((await oRes.json()).data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketForm.name.trim() || ticketForm.capacity < 1) return;

    try {
      const res = await fetch(`/api/v1/events/${eventId}/ticket-types`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ticketForm),
      });

      if (res.ok) {
        setShowAddTicketModal(false);
        setTicketForm({ name: "", description: "", priceMinor: 0, currency: "SAR", capacity: 50 });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 text-start">
      {/* 1. Live Revenue & Commerce Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-[#252322] border-[#BC9368]/50 shadow-md">
          <div className="text-[11px] text-[#BC9368] font-bold mb-1">{locale === "ar" ? "إجمالي الإيرادات" : "Gross Revenue"}</div>
          <div className="text-2xl font-bold text-[#FFFFFF]">
            {((metrics?.grossRevenueMinor || 0) / 100).toFixed(2)} SAR
          </div>
          <div className="text-[10px] text-[#D4D0CD] mt-0.5">
            {metrics?.paidOrders || 0} {locale === "ar" ? "طلبات مدفوعة" : "Paid Orders"}
          </div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#5A5759]/40">
          <div className="text-[11px] text-[#D4D0CD] mb-1">{locale === "ar" ? "التذاكر المباعة" : "Tickets Sold"}</div>
          <div className="text-2xl font-bold text-[#FFFFFF]">{metrics?.ticketsSold || 0}</div>
          <div className="text-[10px] text-[#34C759] mt-0.5">
            +{metrics?.ticketsReserved || 0} {locale === "ar" ? "محجوزة قيد الدفع" : "Reserved"}
          </div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#5A5759]/40">
          <div className="text-[11px] text-[#D4D0CD] mb-1">{locale === "ar" ? "التسجيلات المجانية" : "Free Registrations"}</div>
          <div className="text-2xl font-bold text-[#FFFFFF]">{metrics?.totalRegistrations || 0}</div>
          <div className="text-[10px] text-[#5A5759] mt-0.5">
            {locale === "ar" ? "مسجلين نشطين" : "Active Registrations"}
          </div>
        </Card>

        <Card className="p-4 bg-[#252322] border-[#5A5759]/40">
          <div className="text-[11px] text-[#D4D0CD] mb-1">{locale === "ar" ? "المقاعد المتبقية" : "Available Capacity"}</div>
          <div className="text-2xl font-bold text-[#BC9368]">{metrics?.ticketsRemaining || 0}</div>
          <div className="text-[10px] text-[#5A5759] mt-0.5">
            {metrics?.ticketTypesCount || 0} {locale === "ar" ? "فئات تذاكر" : "Ticket Tiers"}
          </div>
        </Card>
      </div>

      {/* 2. Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#5A5759]/30 pb-2">
        <button
          onClick={() => setSubTab("TICKETS")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            subTab === "TICKETS" ? "bg-[#252322] text-[#FFFFFF] border border-[#BC9368]" : "text-[#D4D0CD]"
          }`}
        >
          <Ticket className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "فئات التذاكر" : "Ticket Tiers"}</span>
        </button>

        <button
          onClick={() => setSubTab("REGISTRATIONS")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            subTab === "REGISTRATIONS" ? "bg-[#252322] text-[#FFFFFF] border border-[#BC9368]" : "text-[#D4D0CD]"
          }`}
        >
          <UserCheck className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "سجل المسجلين مجاناً" : "Free Registrations"}</span>
        </button>

        <button
          onClick={() => setSubTab("ORDERS")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            subTab === "ORDERS" ? "bg-[#252322] text-[#FFFFFF] border border-[#BC9368]" : "text-[#D4D0CD]"
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "سجل طلبات الشراء" : "Orders & Payments"}</span>
        </button>
      </div>

      {/* SUBTAB 1: TICKET TIERS */}
      {subTab === "TICKETS" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#FFFFFF]">{locale === "ar" ? "فئات التذاكر المعروضة للبيع" : "Configured Ticket Tiers"}</h3>
            <Button variant="primary" size="sm" onClick={() => setShowAddTicketModal(true)} className="text-xs">
              <Plus className="w-3.5 h-3.5 me-1" />
              {locale === "ar" ? "إضافة فئة تذكرة" : "Add Ticket Tier"}
            </Button>
          </div>

          <Card className="bg-[#252322] border-[#5A5759]/30 overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-[#1B1B1B] text-[#D4D0CD]">
                <tr>
                  <th className="p-3 text-start">{locale === "ar" ? "الفئة" : "Name"}</th>
                  <th className="p-3 text-start">{locale === "ar" ? "السعر" : "Price"}</th>
                  <th className="p-3 text-start">{locale === "ar" ? "السعة" : "Capacity"}</th>
                  <th className="p-3 text-start">{locale === "ar" ? "المباع" : "Sold"}</th>
                  <th className="p-3 text-start">{locale === "ar" ? "المحجوز" : "Reserved"}</th>
                  <th className="p-3 text-start">{locale === "ar" ? "الحالة" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#5A5759]/20">
                {ticketTypes.map((t) => (
                  <tr key={t.id} className="hover:bg-[#1B1B1B]/40">
                    <td className="p-3 font-semibold text-[#FFFFFF]">{t.name}</td>
                    <td className="p-3 font-mono text-[#BC9368]">{(t.priceMinor / 100).toFixed(2)} {t.currency}</td>
                    <td className="p-3 text-[#FFFFFF]">{t.capacity}</td>
                    <td className="p-3 text-[#34C759] font-bold">{t.soldCount}</td>
                    <td className="p-3 text-[#FF9500] font-bold">{t.reservedCount}</td>
                    <td className="p-3"><Badge variant="neutral">{t.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* SUBTAB 2: REGISTRATIONS */}
      {subTab === "REGISTRATIONS" && (
        <Card className="bg-[#252322] border-[#5A5759]/30 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[#1B1B1B] text-[#D4D0CD]">
              <tr>
                <th className="p-3 text-start">{locale === "ar" ? "الاسم" : "Name"}</th>
                <th className="p-3 text-start">{locale === "ar" ? "البريد" : "Email"}</th>
                <th className="p-3 text-start">{locale === "ar" ? "رقم التصريح" : "Pass Reference"}</th>
                <th className="p-3 text-start">{locale === "ar" ? "تاريخ التسجيل" : "Registered At"}</th>
                <th className="p-3 text-start">{locale === "ar" ? "الحالة" : "Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#5A5759]/20">
              {registrations.map((r) => (
                <tr key={r.id} className="hover:bg-[#1B1B1B]/40">
                  <td className="p-3 font-semibold text-[#FFFFFF]">{r.name}</td>
                  <td className="p-3 text-[#D4D0CD]">{r.email || "—"}</td>
                  <td className="p-3 font-mono text-[#BC9368]">{r.publicReference}</td>
                  <td className="p-3 text-[#D4D0CD]">{new Date(r.registeredAt).toLocaleString()}</td>
                  <td className="p-3"><Badge variant="success">{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* SUBTAB 3: ORDERS */}
      {subTab === "ORDERS" && (
        <Card className="bg-[#252322] border-[#5A5759]/30 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[#1B1B1B] text-[#D4D0CD]">
              <tr>
                <th className="p-3 text-start">{locale === "ar" ? "رقم الطلب" : "Reference"}</th>
                <th className="p-3 text-start">{locale === "ar" ? "المشتري" : "Buyer"}</th>
                <th className="p-3 text-start">{locale === "ar" ? "المبلغ" : "Amount"}</th>
                <th className="p-3 text-start">{locale === "ar" ? "حالة الطلب" : "Order Status"}</th>
                <th className="p-3 text-start">{locale === "ar" ? "تاريخ الإنشاء" : "Created At"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#5A5759]/20">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#1B1B1B]/40">
                  <td className="p-3 font-mono text-[#BC9368]">{o.publicReference}</td>
                  <td className="p-3 font-semibold text-[#FFFFFF]">{o.buyerName}</td>
                  <td className="p-3 font-mono text-[#FFFFFF]">{(o.totalMinor / 100).toFixed(2)} {o.currency}</td>
                  <td className="p-3">
                    <Badge variant={o.status === "PAID" ? "success" : o.status === "FAILED" ? "danger" : "warning"}>
                      {o.status}
                    </Badge>
                  </td>
                  <td className="p-3 text-[#D4D0CD]">{new Date(o.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Modal: Add Ticket Tier */}
      {showAddTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="bg-[#252322] border border-[#BC9368]/40 rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#FFFFFF]">{locale === "ar" ? "إضافة فئة تذكرة جديدة" : "Add Ticket Tier"}</h3>
            <form onSubmit={handleCreateTicket} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "اسم الفئة *" : "Tier Name *"}</label>
                <input
                  type="text"
                  required
                  value={ticketForm.name}
                  onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                  placeholder="VIP Pass / Early Bird"
                  className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                />
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "السعر بالهللات (SAR Minor) *" : "Price Minor (e.g. 14900 = 149 SAR) *"}</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={ticketForm.priceMinor}
                  onChange={(e) => setTicketForm({ ...ticketForm, priceMinor: Number(e.target.value) })}
                  className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                />
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "السعة القصوى للتذاكر *" : "Total Capacity *"}</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={ticketForm.capacity}
                  onChange={(e) => setTicketForm({ ...ticketForm, capacity: Number(e.target.value) })}
                  className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#5A5759]/30">
                <Button type="button" variant="secondary" onClick={() => setShowAddTicketModal(false)}>
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </Button>
                <Button type="submit" variant="primary">
                  {locale === "ar" ? "حفظ الفئة" : "Save Tier"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
