"use client";

import React, { useState, useEffect } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Modal, Button, Badge } from "@sharrifna/ui";
import { DEFAULT_PLANS, ENTITLEMENT_KEYS } from "@sharrifna/shared";
import { Check, Sparkles, ShieldCheck, AlertCircle, CheckCircle2, User, Building2, CreditCard } from "lucide-react";

interface PlanCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
  currentPlanCode?: string;
  onSuccess?: () => void;
}

export function PlanCheckoutModal({
  isOpen,
  onClose,
  organizationId,
  currentPlanCode = "B2C_ECONOMY",
  onSuccess,
}: PlanCheckoutModalProps) {
  const { locale } = useDirection();
  const [audienceType, setAudienceType] = useState<"B2C" | "B2B">("B2C");
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>("B2C_PRO");
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<any | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Load plans from API
  useEffect(() => {
    if (!isOpen) {
      setInvoice(null);
      setError(null);
      setIsSuccess(false);
      return;
    }

    async function fetchPlans() {
      setIsLoadingPlans(true);
      try {
        const res = await fetch(`/api/v1/plans?audienceType=${audienceType}`);
        if (res.ok) {
          const json = await res.json();
          if (json.data && json.data.length > 0) {
            setAvailablePlans(json.data);
          } else {
            setAvailablePlans(DEFAULT_PLANS.filter((p) => p.audienceType === audienceType));
          }
        } else {
          setAvailablePlans(DEFAULT_PLANS.filter((p) => p.audienceType === audienceType));
        }
      } catch {
        setAvailablePlans(DEFAULT_PLANS.filter((p) => p.audienceType === audienceType));
      } finally {
        setIsLoadingPlans(false);
      }
    }
    fetchPlans();
  }, [isOpen, audienceType]);

  const activePlans = availablePlans.length > 0
    ? availablePlans
    : DEFAULT_PLANS.filter((p) => p.audienceType === audienceType);

  const selectedPlan = activePlans.find((p) => p.code === selectedPlanCode) || activePlans[0];

  // Initiate plan checkout session
  const handleInitiateCheckout = async () => {
    if (!selectedPlan || !organizationId) return;
    setIsProcessing(true);
    setError(null);

    try {
      const res = await fetch(`/api/v1/organizations/${organizationId}/subscription/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id || selectedPlan.code,
          returnUrl: typeof window !== "undefined" ? window.location.href : "/dashboard",
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "فشل إنشاء جلسة ترقية الباقة");
      }

      setInvoice(json.data?.invoice || json.data?.session);
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء معالجة الترقية");
    } finally {
      setIsProcessing(false);
    }
  };

  // Complete simulated test payment
  const handleSimulatePayment = async () => {
    if (!invoice?.reference) return;
    setIsProcessing(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/billing/simulate-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceReference: invoice.reference,
          outcome: "SUCCEEDED",
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "فشلت عملية محاكاة الدفع");
      }

      setIsSuccess(true);
      if (onSuccess) onSuccess();
      setTimeout(() => {
        onClose();
      }, 1800);
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء تأكيد الدفع");
    } finally {
      setIsProcessing(false);
    }
  };

  // Pricing calculations
  const priceMinor = selectedPlan?.priceMinor || 0;
  const isB2C = selectedPlan?.audienceType === "B2C";
  // B2C is VAT inclusive
  const totalSar = priceMinor / 100;
  const vatRate = 0.15;
  const vatIncludedSar = isB2C ? Math.round(((totalSar * vatRate) / (1 + vatRate)) * 100) / 100 : Math.round(totalSar * vatRate * 100) / 100;
  const netBaseSar = isB2C ? Math.round((totalSar - vatIncludedSar) * 100) / 100 : totalSar;
  const finalTotalSar = isB2C ? totalSar : Math.round((totalSar + vatIncludedSar) * 100) / 100;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={
        <div className="flex items-center gap-2 text-start">
          <Sparkles className="w-5 h-5 text-[#BC9368]" />
          <span className="font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "ترقية باقة المناسبة والمنظمة" : "Upgrade Plan & Platform Entitlements"}
          </span>
        </div>
      }
      description={
        locale === "ar"
          ? "اختر الباقة المناسبة لتفعيل سعة ضيوف أكبر، تصاميم مميزة، مراسلات الواتساب، والتحضير المتزامن بالبوابات."
          : "Select your desired tier to scale guest capacity, unlock premium designs, official WhatsApp, and multi-gate check-in."
      }
    >
      <div className="space-y-6 text-start">
        {/* Success Alert */}
        {isSuccess && (
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/60 text-xs text-emerald-200 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <p className="font-bold text-sm">
                {locale === "ar" ? "تمت ترقية الباقة بنجاح!" : "Plan Upgraded Successfully!"}
              </p>
              <p className="text-[11px] text-emerald-300/80">
                {locale === "ar"
                  ? "تم تفعيل كافة الصلاحيات والحصص وائتمانات الذكاء الاصطناعي لمساحة العمل."
                  : "All entitlements, guest quotas, and AI credits have been activated for your workspace."}
              </p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/60 text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Audience Type Switcher */}
        {!invoice && (
          <div className="flex items-center justify-center gap-2 p-1 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 w-fit mx-auto">
            <button
              type="button"
              onClick={() => {
                setAudienceType("B2C");
                setSelectedPlanCode("B2C_PRO");
              }}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                audienceType === "B2C" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD] hover:text-[#FFFFFF]"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "مناسبات خاصة وأفراد" : "Individuals & Events (B2C)"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAudienceType("B2B");
                setSelectedPlanCode("B2B_BUSINESS");
              }}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                audienceType === "B2B" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD] hover:text-[#FFFFFF]"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "شركات ومؤسسات" : "Business & Agencies (B2B)"}</span>
            </button>
          </div>
        )}

        {/* Plan Cards Grid (Before Checkout Invoice) */}
        {!invoice ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {activePlans.map((plan) => {
              const isSelected = selectedPlanCode === plan.code;
              const isCurrent = currentPlanCode === plan.code;
              const maxGuests = plan.entitlements?.[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]?.value || 50;
              const aiCredits = plan.entitlements?.[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]?.value || 5;

              return (
                <div
                  key={plan.code}
                  onClick={() => setSelectedPlanCode(plan.code)}
                  className={`p-3.5 rounded-xl border text-start cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#2A2624] border-[#BC9368] shadow-[0_0_15px_rgba(188,147,104,0.2)]"
                      : "bg-[#1B1B1B] border-[#5A5759]/30 hover:border-[#BC9368]/50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-bold text-[#FFFFFF] font-arabic">{plan.name}</span>
                      {isCurrent ? (
                        <Badge variant="neutral" className="text-[9px]">
                          {locale === "ar" ? "الحالية" : "Current"}
                        </Badge>
                      ) : isSelected ? (
                        <Badge variant="gold" className="text-[9px]">
                          {locale === "ar" ? "مختارة" : "Selected"}
                        </Badge>
                      ) : null}
                    </div>

                    <div className="mb-2">
                      <span className="text-xl font-bold text-[#FFFFFF]">
                        {plan.priceMinor ? (plan.priceMinor / 100).toLocaleString() : "مخصص"}
                      </span>
                      <span className="text-[10px] text-[#D4D0CD] ms-1">
                        {locale === "ar" ? "ر.س" : "SAR"}
                      </span>
                    </div>

                    <ul className="space-y-1 text-[11px] text-[#D4D0CD] border-t border-[#5A5759]/20 pt-2 mb-2">
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3 h-3 text-[#BC9368]" />
                        <span>{maxGuests === 99999 ? "ضيوف غير محدود" : `حتى ${maxGuests} مدعو`}</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3 h-3 text-[#BC9368]" />
                        <span>{aiCredits} رصيد ذكاء اصطناعي</span>
                      </li>
                    </ul>
                  </div>

                  <div className="text-[10px] text-[#A9A4A6] pt-1 border-t border-[#5A5759]/10">
                    {plan.audienceType === "B2C" ? "شامل الضريبة 15%" : "+ 15% ضريبة على الفاتورة"}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Invoice / Payment Breakdown View */
          <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/40 space-y-4">
            <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
              <div>
                <span className="text-xs text-[#A9A4A6] block">
                  {locale === "ar" ? "رقم مرجع الفاتورة الرسمية" : "Invoice Reference"}
                </span>
                <span className="text-sm font-mono font-bold text-[#FFFFFF]">{invoice.reference}</span>
              </div>
              <Badge variant="gold" className="text-xs">
                {selectedPlan.name}
              </Badge>
            </div>

            {/* Financial Summary */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#D4D0CD]">
                <span>{locale === "ar" ? "المبلغ الأساسي (قبل الضريبة):" : "Net Base Amount:"}</span>
                <span className="font-mono">{netBaseSar.toFixed(2)} {locale === "ar" ? "ر.س" : "SAR"}</span>
              </div>
              <div className="flex justify-between text-[#D4D0CD]">
                <span>{locale === "ar" ? "ضريبة القيمة المضافة (15% ZATCA):" : "VAT (15% ZATCA):"}</span>
                <span className="font-mono">{vatIncludedSar.toFixed(2)} {locale === "ar" ? "ر.س" : "SAR"}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#FFFFFF] pt-2 border-t border-[#5A5759]/30">
                <span>{locale === "ar" ? "الإجمالي المستحق للسداد:" : "Total Payable Amount:"}</span>
                <span className="font-mono text-[#D5B490]">{finalTotalSar.toFixed(2)} {locale === "ar" ? "ر.س" : "SAR"}</span>
              </div>
            </div>

            {/* Gateways Info */}
            <div className="p-3 rounded-xl bg-[#252322] border border-[#5A5759]/30 text-[11px] text-[#A9A4A6] space-y-1">
              <div className="flex items-center gap-1.5 text-[#D5B490] font-semibold">
                <CreditCard className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "معلومات الدفع والتكامل المالي:" : "Payment & Gateway Info:"}</span>
              </div>
              <p>
                {locale === "ar"
                  ? "تدعم المنصة بوابة ميسر (Moyasar) الرسمية لبطاقات مدى، فيزا، وماستركارد. يتوفر زر المحاكاة أدناه للاختبار والتفعيل الفوري في بيئة التطوير والساندبوكس."
                  : "Production transactions route via Moyasar (mada, Visa, MasterCard). Use sandbox simulation below for instantaneous verified activation."}
              </p>
            </div>
          </div>
        )}

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#5A5759]/30">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isProcessing}>
            {locale === "ar" ? "إلغاء" : "Cancel"}
          </Button>

          {!invoice ? (
            <Button
              size="sm"
              onClick={handleInitiateCheckout}
              isLoading={isProcessing}
              className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold"
            >
              <span>{locale === "ar" ? "متابعة الترقية والدفع" : "Proceed to Upgrade"}</span>
              <CreditCard className="w-3.5 h-3.5 ms-2" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleSimulatePayment}
              isLoading={isProcessing}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
            >
              <CheckCircle2 className="w-3.5 h-3.5 me-2" />
              <span>{locale === "ar" ? "تأكيد الدفع التجريبي والتفعيل الفوري (Sandbox)" : "Confirm Simulated Payment"}</span>
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
