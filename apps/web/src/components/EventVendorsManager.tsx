"use client";

import React, { useState, useEffect, useTransition } from "react";
import { Handshake, Mail, Phone, User } from "lucide-react";
import type { EventVendor, VendorCategory, VendorStatus } from "@sharrifna/shared";

interface EventVendorsManagerProps {
  eventId: string;
}

const CATEGORY_LABELS: Record<VendorCategory, { ar: string; en: string }> = {
  CATERING: { ar: "الضيافة والبوفيه", en: "Catering" },
  PHOTOGRAPHY: { ar: "التصوير والتوثيق", en: "Photography" },
  AV_LIGHTING: { ar: "الصوتيات والإضاءة", en: "A/V & Lighting" },
  FLORAL_DECOR: { ar: "الزهور والديكور", en: "Floral & Decor" },
  SECURITY: { ar: "الحراسة والسلامة", en: "Security" },
  HOSPITALITY: { ar: "الاستقبال والترحيب", en: "Hospitality" },
  PRINTING: { ar: "المطبوعات والشاشات", en: "Printing" },
  ENTERTAINMENT: { ar: "الفقرات الترفيهية", en: "Entertainment" },
  LOGISTICS: { ar: "النقل واللوجستيات", en: "Logistics" },
  OTHER: { ar: "خدمات أخرى", en: "Other" },
};

const STATUS_LABELS: Record<VendorStatus, { ar: string; en: string; color: string }> = {
  INQUIRY: { ar: "استفسار مبدئي", en: "Inquiry", color: "bg-slate-100 text-slate-700 border-slate-300" },
  PROPOSAL_RECEIVED: { ar: "تم استلام العرض", en: "Proposal Received", color: "bg-blue-100 text-blue-700 border-blue-300" },
  CONTRACTED: { ar: "تم التعاقد", en: "Contracted", color: "bg-amber-100 text-amber-800 border-amber-300" },
  CONFIRMED: { ar: "مؤكد", en: "Confirmed", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  DELIVERED: { ar: "تم الإنجاز", en: "Delivered", color: "bg-purple-100 text-purple-800 border-purple-300" },
  CANCELLED: { ar: "ملغي", en: "Cancelled", color: "bg-rose-100 text-rose-800 border-rose-300" },
};

export function EventVendorsManager({ eventId }: EventVendorsManagerProps) {
  const [vendors, setVendors] = useState<EventVendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [category, setCategory] = useState<VendorCategory>("CATERING");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [agreedCostSar, setAgreedCostSar] = useState<string>("0");
  const [status, setStatus] = useState<VendorStatus>("INQUIRY");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/v1/events/${eventId}/vendors`);
      if (!res.ok) {
        throw new Error(`Failed to load vendors: ${res.statusText}`);
      }
      const data = await res.json();
      setVendors(data.data || data.vendors || []);
    } catch (err: any) {
      setError(err.message || "Failed to load vendors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [eventId]);

  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const costNum = parseFloat(agreedCostSar) || 0;
    const agreedCostMinor = Math.round(costNum * 100);

    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/vendors`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            companyName: companyName || undefined,
            category,
            contactName,
            phone,
            email: email || undefined,
            status,
            agreedCostMinor,
            notes: notes || undefined,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to create vendor");
        }

        setName("");
        setCompanyName("");
        setCategory("CATERING");
        setContactName("");
        setPhone("");
        setEmail("");
        setAgreedCostSar("0");
        setStatus("INQUIRY");
        setNotes("");
        setShowAddModal(false);
        await fetchVendors();
      } catch (err: any) {
        setFormError(err.message || "Failed to add vendor");
      }
    });
  };

  const handleStatusChange = async (vendorId: string, newStatus: VendorStatus) => {
    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/vendors/${vendorId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        });
        if (!res.ok) throw new Error("Failed to update status");
        await fetchVendors();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  const handleDeleteVendor = async (vendorId: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا المورد؟")) return;
    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/vendors/${vendorId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to delete vendor");
        await fetchVendors();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  const filteredVendors = vendors.filter((v) => {
    if (selectedCategory !== "ALL" && v.category !== selectedCategory) return false;
    if (selectedStatus !== "ALL" && v.status !== selectedStatus) return false;
    return true;
  });

  const totalCommittedCostMinor = vendors
    .filter((v) => v.status === "CONTRACTED" || v.status === "CONFIRMED" || v.status === "DELIVERED")
    .reduce((sum, v) => sum + v.agreedCostMinor, 0);

  return (
    <div className="space-y-6">
      {/* Header & Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900">سجل الموردين ومزودي الخدمات</h2>
          <p className="text-sm text-slate-500 mt-1">
            إدارة عروض الأسعار، عقود التوريد، وبيانات التواصل لمزودي خدمات الفعالية.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right pl-4 border-l border-slate-200 hidden sm:block">
            <div className="text-xs text-slate-500">إجمالي العقود المؤكدة</div>
            <div className="text-lg font-bold text-emerald-700">
              {(totalCommittedCostMinor / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ر.س
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm"
          >
            + إضافة مورد جديد
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
        <div className="text-sm font-medium text-slate-700">تصفية حسب:</div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="ALL">جميع التخصصات ({vendors.length})</option>
          {Object.entries(CATEGORY_LABELS).map(([catKey, label]) => (
            <option key={catKey} value={catKey}>
              {label.ar} ({vendors.filter((v) => v.category === catKey).length})
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="ALL">جميع الحالات</option>
          {Object.entries(STATUS_LABELS).map(([statusKey, info]) => (
            <option key={statusKey} value={statusKey}>
              {info.ar}
            </option>
          ))}
        </select>

        {(selectedCategory !== "ALL" || selectedStatus !== "ALL") && (
          <button
            onClick={() => {
              setSelectedCategory("ALL");
              setSelectedStatus("ALL");
            }}
            className="text-xs text-indigo-600 hover:underline mr-auto"
          >
            إعادة تعيين الفلاتر
          </button>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-xs underline">إغلاق</button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="py-12 text-center text-slate-400">جاري تحميل سجل الموردين...</div>
      ) : filteredVendors.length === 0 ? (
        <div className="text-center py-16 bg-white border border-dashed border-slate-300 rounded-xl">
          <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <Handshake className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-700">لا يوجد موردون مسجلون</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            {vendors.length === 0
              ? "قم بإضافة أول مورد أو مزود خدمة لتنظيم التواصل ومتابعة العقود والميزانية."
              : "لا توجد نتائج تطابق الفلاتر المحددة حالياً."}
          </p>
          {vendors.length === 0 && (
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm"
            >
              + إضافة مورد الآن
            </button>
          )}
        </div>
      ) : (
        /* Vendors Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVendors.map((vendor) => {
            const statusConfig = STATUS_LABELS[vendor.status] || STATUS_LABELS.INQUIRY;
            const categoryConfig = CATEGORY_LABELS[vendor.category] || CATEGORY_LABELS.OTHER;

            return (
              <div
                key={vendor.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {categoryConfig.ar}
                      </span>
                      <h4 className="text-base font-bold text-slate-900 mt-1.5">{vendor.name}</h4>
                      {vendor.companyName && (
                        <div className="text-xs text-slate-500">{vendor.companyName}</div>
                      )}
                    </div>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${statusConfig.color}`}
                    >
                      {statusConfig.ar}
                    </span>
                  </div>

                  {/* Contact Info */}
                  <div className="my-3 py-3 border-y border-slate-100 text-xs space-y-1.5 text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        <span>الشخص المسؤول:</span>
                      </span>
                      <span className="font-medium text-slate-800">{vendor.contactName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        <span>الهاتف:</span>
                      </span>
                      <a href={`tel:${vendor.phone}`} className="hover:underline text-indigo-600 font-mono" dir="ltr">
                        {vendor.phone}
                      </a>
                    </div>
                    {vendor.email && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400 inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" />
                          <span>البريد:</span>
                        </span>
                        <a href={`mailto:${vendor.email}`} className="hover:underline text-indigo-600">
                          {vendor.email}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Cost & Notes */}
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-slate-500">التكلفة المتفق عليها:</span>
                    <span className="font-bold text-slate-900">
                      {(vendor.agreedCostMinor / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ر.س
                    </span>
                  </div>

                  {vendor.notes && (
                    <div className="p-2 bg-slate-50 rounded text-xs text-slate-600 border border-slate-100 mt-2 line-clamp-2">
                      {vendor.notes}
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <select
                    value={vendor.status}
                    onChange={(e) => handleStatusChange(vendor.id, e.target.value as VendorStatus)}
                    disabled={isPending}
                    className="text-xs border border-slate-200 rounded px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.ar}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => handleDeleteVendor(vendor.id)}
                    disabled={isPending}
                    className="text-xs text-rose-500 hover:text-rose-700 px-2 py-1 rounded hover:bg-rose-50"
                  >
                    حذف
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Vendor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-bold text-slate-900">إضافة مورد جديد</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded mb-4">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateVendor} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">اسم المورد / الشهرة *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: استديو رتوش"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">اسم الشركة الرسمي</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="شركة رتوش للإنتاج ذ.م.م"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">مجال الخدمة *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as VendorCategory)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.ar}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">حالة التعاقد *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as VendorStatus)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.ar}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">اسم مسؤول التواصل *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="مثال: فهد السالم"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">رقم الهاتف الجوال *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0501234567"
                    dir="ltr"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@vendor.com"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">التكلفة المتفق عليها (ر.س)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={agreedCostSar}
                    onChange={(e) => setAgreedCostSar(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">ملاحظات وشروط إضافية</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظات حول أوقات التواجد، شروط الدفع، أو تفاصيل المعدات..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                >
                  {isPending ? "جاري الحفظ..." : "حفظ المورد"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
