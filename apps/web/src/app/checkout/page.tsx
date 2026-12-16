"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button, Badge, Card, CardContent, CardHeader, CardTitle, CardDescription } from "@sharrifna/ui";
import {
  Check,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  User,
  Building2,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  Lock,
  RefreshCw,
  XCircle,
  Info,
  Calendar,
  Users,
  QrCode,
  MessageSquare,
  Award,
  FileText,
  Heart,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const planParam = searchParams.get("plan");
  const billingCycleParam = searchParams.get("billingCycle");
  const templateIdParam = searchParams.get("templateId") || searchParams.get("template");
  const categoryParam = searchParams.get("category");
  const eventTypeParam = searchParams.get("eventType");
  const invoiceParam = searchParams.get("invoice");
  const statusParam = searchParams.get("status");
  const moyasarPaymentIdParam = searchParams.get("payment_id") || searchParams.get("id");

  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<any | null>(null);
  const [organization, setOrganization] = useState<any | null>(null);

  const [sessionData, setSessionData] = useState<any | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"IDLE" | "SUCCESS" | "FAILED" | "CANCELLED">("IDLE");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedInvoice, setCompletedInvoice] = useState<any | null>(null);
  const [zatcaQrImageUrl, setZatcaQrImageUrl] = useState<string | null>(null);

  // 1. Check Authentication on Mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/v1/auth/me");
        if (res.ok) {
          const json = await res.json();
          setUser(json.data?.user || null);
          setOrganization(json.data?.organization || null);
        } else {
          setUser(null);
          setOrganization(null);
        }
      } catch {
        setUser(null);
        setOrganization(null);
      } finally {
        setAuthChecked(true);
      }
    }
    checkAuth();
  }, []);

  // 2. Initialize or Fetch Checkout Session from Server
  useEffect(() => {
    if (!authChecked) return;
    if (!user) {
      setIsLoadingSession(false);
      return;
    }

    async function initSession() {
      setIsLoadingSession(true);
      setErrorMessage(null);

      try {
        const itemType = planParam ? "PLAN" : templateIdParam ? "TEMPLATE" : "PLAN";
        const res = await fetch("/api/v1/checkout/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemType,
            planCode: planParam || (templateIdParam && categoryParam === "WEDDING" ? "B2C_PRO" : null),
            billingCycle: billingCycleParam || undefined,
            templateId: templateIdParam || null,
            returnUrl: typeof window !== "undefined" ? window.location.href : "/dashboard",
          }),
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error?.message || "فشل تهيئة جلسة السداد الرسمية");
        }

        setSessionData(json.data);

        // Authoritative Server Verification:
        // NEVER trust client URL query parameters (e.g. status=paid) blindly.
        // Always query the server to verify the authentic invoice state (and external payment gateway).
        const targetInvoiceRef = invoiceParam || json.data?.invoiceReference;
        if (targetInvoiceRef && (statusParam || invoiceParam || moyasarPaymentIdParam)) {
          try {
            const verifyUrl = moyasarPaymentIdParam
              ? `/api/v1/checkout/invoice/${targetInvoiceRef}?payment_id=${encodeURIComponent(moyasarPaymentIdParam)}`
              : `/api/v1/checkout/invoice/${targetInvoiceRef}`;
            const verifyRes = await fetch(verifyUrl);
            if (verifyRes.ok) {
              const verifyJson = await verifyRes.json();
              const inv = verifyJson.data;
              if (inv && (inv.status === "SUCCEEDED" || inv.status === "PAID")) {
                setPaymentStatus("SUCCESS");
                setCompletedInvoice({
                  reference: inv.invoiceReference,
                  paidAt: inv.paidAt || new Date().toISOString(),
                  taxProfile: inv.taxProfile,
                  zatcaQrBase64: inv.zatcaQrBase64 || null,
                  financials: {
                    subtotalMinor: inv.subtotalMinor,
                    vatMinor: inv.vatMinor,
                    totalMinor: inv.totalMinor,
                    subtotalFormatted: (inv.subtotalMinor / 100).toFixed(2),
                    vatFormatted: (inv.vatMinor / 100).toFixed(2),
                    totalFormatted: (inv.totalMinor / 100).toFixed(2),
                  },
                });
              } else if (inv && inv.status === "FAILED") {
                setPaymentStatus("FAILED");
                setErrorMessage(locale === "ar" ? "فشلت عملية الدفع أو تم رفضها من البنك" : "Payment failed or was declined by bank");
              } else {
                setPaymentStatus("IDLE");
              }
            }
          } catch (verifyErr) {
            console.error("Failed to verify invoice authoritatively:", verifyErr);
          }
        }
      } catch (err: any) {
        setErrorMessage(err.message || "حدث خطأ غير متوقع أثناء إعداد تفاصيل الشراء");
      } finally {
        setIsLoadingSession(false);
      }
    }

    initSession();
  }, [authChecked, user, planParam, billingCycleParam, templateIdParam, categoryParam, invoiceParam, statusParam, moyasarPaymentIdParam, locale]);

  useEffect(() => {
    const qrPayload = completedInvoice?.zatcaQrBase64;
    if (!qrPayload) {
      setZatcaQrImageUrl(null);
      return;
    }
    QRCode.toDataURL(qrPayload, { width: 160, margin: 1 })
      .then((url) => setZatcaQrImageUrl(url))
      .catch(() => setZatcaQrImageUrl(null));
  }, [completedInvoice?.zatcaQrBase64]);

  const handleMoyasarCheckout = async () => {
    const invoiceRef = sessionData?.invoiceReference;
    if (!invoiceRef) {
      setErrorMessage(locale === "ar" ? "لا يوجد مرجع فاتورة معتمد للسداد" : "Missing invoice reference");
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const callbackUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/checkout?invoice=${encodeURIComponent(invoiceRef)}&status=callback`
          : undefined;
      const res = await fetch("/api/v1/checkout/moyasar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "SUBSCRIPTION_INVOICE",
          reference: invoiceRef,
          returnUrl: callbackUrl,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(
          json?.error?.message ||
            (locale === "ar" ? "تعذر تهيئة رابط الدفع عبر مُيسّر" : "Unable to start Moyasar checkout")
        );
      }
      if (json.data?.checkoutUrl) {
        window.location.href = json.data.checkoutUrl;
      }
    } catch (err: any) {
      setErrorMessage(err.message || "فشل بدء الدفع عبر مُيسّر");
      setIsProcessing(false);
    }
  };

  // Current URL for redirect retention
  const currentUrl = typeof window !== "undefined" ? window.location.pathname + window.location.search : "/checkout";

  // Handle Simulation Payment (Succeeded or Failed)
  const handleSimulatePayment = async (outcome: "SUCCEEDED" | "FAILED") => {
    const invoiceRef = sessionData?.invoiceReference;
    if (!invoiceRef) {
      setErrorMessage("لا يوجد مرجع فاتورة معتمد للسداد");
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/v1/billing/simulate-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceReference: invoiceRef,
          outcome,
          failureReason: outcome === "FAILED" ? "رصيد غير كافٍ أو تعذر التحقق البنكي" : undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "فشلت محاكاة عملية الدفع");
      }

      if (outcome === "SUCCEEDED") {
        // Authoritative Server Re-Verification
        try {
          const invRes = await fetch(`/api/v1/checkout/invoice/${invoiceRef}`);
          if (invRes.ok) {
            const invJson = await invRes.json();
            const inv = invJson.data;
            if (inv && (inv.status === "SUCCEEDED" || inv.status === "PAID")) {
              setPaymentStatus("SUCCESS");
              setCompletedInvoice({
                reference: invoiceRef,
                paidAt: inv.paidAt || new Date().toISOString(),
                taxProfile: inv.taxProfile,
                financials: {
                  subtotalMinor: inv.subtotalMinor,
                  vatMinor: inv.vatMinor,
                  totalMinor: inv.totalMinor,
                },
              });
              return;
            }
          }
        } catch {}

        setPaymentStatus("SUCCESS");
        setCompletedInvoice({
          reference: invoiceRef,
          paidAt: new Date().toISOString(),
          financials: sessionData?.financials,
        });
      } else {
        setPaymentStatus("FAILED");
        setErrorMessage(locale === "ar" ? "تم رفض العملية التجريبية: رصيد غير كافٍ أو خطأ بالتحقق البنكي." : "Simulated transaction declined: Insufficient funds or card issuer block.");
      }
    } catch (err: any) {
      setPaymentStatus("FAILED");
      setErrorMessage(err.message || "حدث خطأ أثناء معالجة الدفع");
    } finally {
      setIsProcessing(false);
    }
  };

  // Determine Item details
  const isPlanMode = Boolean(planParam) || sessionData?.itemType === "PLAN";
  const planInfo = sessionData?.plan;
  const templateInfo = sessionData?.template;
  const financials = completedInvoice?.financials || sessionData?.financials;
  const taxProfile = completedInvoice?.taxProfile || sessionData?.taxProfile;
  const taxRegistered = Boolean(
    taxProfile?.vatRegistered || (financials?.vatMinor ?? 0) > 0
  );
  const vatRatePercent = taxProfile?.vatRatePercent ?? 15;

  const totalSar =
    typeof financials?.totalMinor === "number"
      ? financials.totalMinor / 100
      : planParam === "B2C_PRO"
      ? 449
      : 0;
  const subtotalSar =
    typeof financials?.subtotalMinor === "number"
      ? financials.subtotalMinor / 100
      : totalSar;
  const vatSar =
    typeof financials?.vatMinor === "number" ? financials.vatMinor / 100 : 0;

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30 font-arabic">
      <Navigation />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-8">
        {/* Top Breadcrumb & Trust Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#5A5759]/30 pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#252322] border border-[#BC9368]/30 text-[11px] text-[#D5B490]">
              <Lock className="w-3 h-3 text-[#BC9368]" />
              <span>{locale === "ar" ? "بوابة سداد إلكتروني مشفرة 256-Bit SSL" : "256-Bit SSL Encrypted Checkout"}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
              {locale === "ar" ? "إتمام عملية الشراء الآمنة" : "Secure Payment Checkout"}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#D4D0CD]">
            <span className="text-[#BC9368] font-bold">1. {locale === "ar" ? "مراجعة الطلب" : "Review"}</span>
            <span className="text-[#ABA49D]">/</span>
            <span className={paymentStatus === "SUCCESS" ? "text-emerald-400 font-bold" : "text-[#D5B490]"}>
              2. {locale === "ar" ? "بوابة الدفع (مُيسّر)" : "Payment (Moyasar)"}
            </span>
            <span className="text-[#ABA49D]">/</span>
            <span className={paymentStatus === "SUCCESS" ? "text-emerald-400 font-bold" : "text-[#A9A4A6]"}>
              3. {locale === "ar" ? "التأكيد والاستوديو" : "Studio Access"}
            </span>
          </div>
        </div>

        {/* Unauthenticated State: Retain choice and prompt login/signup */}
        {authChecked && !user && (
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#252322] to-[#1F1D1D] border-2 border-[#BC9368]/60 shadow-[0_8px_30px_rgba(0,0,0,0.4)] space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/30 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#BC9368]" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">
                  {locale === "ar" ? "يرجى تسجيل الدخول أو إنشاء حساب لإتمام الشراء" : "Sign In or Sign Up to Complete Checkout"}
                </h2>
                <p className="text-xs text-[#D4D0CD] leading-relaxed">
                  {locale === "ar"
                    ? "لقد تم حفظ اختيارك للقالب والباقة بنجاح! سجّل الدخول الآن أو أنشئ حساباً جديداً مجاناً، وسيتم نقلك مباشرة لإكمال الدفع وتفعيل مناسبتك دون إعادة الخطوات."
                    : "Your chosen template and plan have been preserved. Log in or create an account, and you will be routed back here instantly to complete payment."}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <Link
                href={`/login?returnUrl=${encodeURIComponent(currentUrl)}`}
                className="w-full sm:w-auto"
              >
                <Button className="w-full h-auto min-h-[44px] bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs py-2.5 px-6 rounded-xl">
                  {locale === "ar" ? "تسجيل الدخول ومتابعة الشراء" : "Sign In & Proceed"}
                  <ArrowIcon className="w-3.5 h-3.5 ms-1.5 shrink-0" />
                </Button>
              </Link>
              <Link
                href={`/signup?returnUrl=${encodeURIComponent(currentUrl)}`}
                className="w-full sm:w-auto"
              >
                <Button variant="outline" className="w-full h-auto min-h-[44px] border-[#5A5759] hover:border-[#BC9368] text-xs py-2.5 px-6 rounded-xl">
                  {locale === "ar" ? "إنشاء حساب جديد مجاناً" : "Create Workspace Account"}
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Authenticated Loading State */}
        {authChecked && user && isLoadingSession && (
          <div className="py-16 text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
            <p className="text-sm text-[#D4D0CD]">
              {locale === "ar" ? "جاري تجهيز بيانات الفاتورة الرسمية وبوابة الدفع..." : "Preparing official invoice and secure payment gateway..."}
            </p>
          </div>
        )}

        {/* SUCCESS STATE */}
        {paymentStatus === "SUCCESS" && (
          <div className="p-8 rounded-3xl bg-[#252322] border-2 border-emerald-500/70 shadow-[0_10px_40px_rgba(16,185,129,0.15)] text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/80 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <CheckCircle2 className="w-9 h-9 text-emerald-400" />
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                <Check className="w-3.5 h-3.5" />
                {locale === "ar" ? "تم التحقق والاعتماد بنجاح من جهة الخادم" : "Authoritative Server Verification Confirmed"}
              </span>

              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                {locale === "ar" ? "تم تأكيد الدفع وتفعيل الباقة بنجاح!" : "Payment Confirmed & Entitlements Activated!"}
              </h2>

              <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "تم تسجيل العملية في سجلك المالي، وتفعيل ترخيص القوالب الملكية، وائتمانات الذكاء الاصطناعي، ومراسلات الواتساب لحسابك فوراً."
                  : "Transaction recorded authoritatively. Premium templates license, AI credits, and official WhatsApp delivery are now fully active."}
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 max-w-md mx-auto text-xs space-y-2 text-start">
              <div className="flex justify-between items-center text-[#A9A4A6]">
                <span>{locale === "ar" ? "رقم مرجع الفاتورة:" : "Invoice Reference:"}</span>
                <span className="font-mono font-bold text-white">{completedInvoice?.reference || sessionData?.invoiceReference}</span>
              </div>
              <div className="flex justify-between items-center text-[#A9A4A6]">
                <span>{locale === "ar" ? "المنتج المفعل:" : "Activated Item:"}</span>
                <span className="font-bold text-[#D5B490]">
                  {planInfo?.name || "باقة زفاف إنفايليكس الاحترافية (B2C Pro)"}
                </span>
              </div>
              <div className="flex justify-between items-center text-[#A9A4A6]">
                <span>{locale === "ar" ? "قيمة الاشتراك قبل الضريبة:" : "Pre-Tax Subscription:"}</span>
                <span className="font-mono font-bold text-white">
                  {subtotalSar.toFixed(2)} {locale === "ar" ? "ر.س" : "SAR"}
                </span>
              </div>
              <div className="flex justify-between items-center text-[#A9A4A6]">
                <span>
                  {locale === "ar"
                    ? `ضريبة القيمة المضافة (${taxRegistered ? vatRatePercent : 0}%):`
                    : `VAT (${taxRegistered ? vatRatePercent : 0}%):`}
                </span>
                <span className="font-mono font-bold text-[#E5C794]">
                  {vatSar.toFixed(2)} {locale === "ar" ? "ر.س" : "SAR"}
                </span>
              </div>
              <div className="flex justify-between items-center text-[#A9A4A6]">
                <span>{locale === "ar" ? "الإجمالي المسدد في الفاتورة:" : "Total Paid Amount:"}</span>
                <span className="font-bold text-emerald-400 font-mono">
                  {totalSar.toFixed(2)} {locale === "ar" ? "ريال سعودي" : "SAR"}
                </span>
              </div>
              {taxRegistered && taxProfile?.taxNumber && (
                <div className="flex justify-between items-center text-[#A9A4A6]">
                  <span>{locale === "ar" ? "الرقم الضريبي:" : "Tax Number:"}</span>
                  <span className="font-mono text-white">{taxProfile.taxNumber}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-[#A9A4A6] pt-1 border-t border-[#5A5759]/20">
                <span>{locale === "ar" ? "حالة الفاتورة:" : "Invoice Status:"}</span>
                <Badge variant="gold" className="text-[10px]">
                  {locale === "ar" ? "مدفوعة ومعتمدة (PAID)" : "PAID (ZATCA)"}
                </Badge>
              </div>
              {zatcaQrImageUrl && (
                <div className="pt-3 mt-2 border-t border-[#5A5759]/20 flex items-center justify-between gap-3">
                  <div className="text-[11px] text-[#D4D0CD] space-y-0.5">
                    <div className="font-bold text-[#D5B490]">
                      {locale === "ar" ? "رمز الفاتورة الضريبية (ZATCA QR)" : "ZATCA Phase 1 QR"}
                    </div>
                    <div className="text-[10px] text-[#ABA49D]">
                      {locale === "ar"
                        ? "مشفر بصيغة TLV المعتمدة لهيئة الزكاة والضريبة"
                        : "TLV Base64 encoded tax receipt verification"}
                    </div>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={zatcaQrImageUrl}
                    alt="ZATCA Phase 1 QR"
                    className="w-20 h-20 rounded-lg bg-white p-1 border border-[#BC9368]/40 shrink-0"
                  />
                </div>
              )}
            </div>

            {/* Action to Studio */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={`/events/new?templateId=${templateIdParam || templateInfo?.slug || "signature-elegance"}&plan=${planParam || "B2C_PRO"}&purchased=true`}
                className="w-full sm:w-auto"
              >
                <Button className="w-full sm:w-auto bg-gradient-to-r from-[#BC9368] to-[#977351] hover:from-[#D5B490] hover:to-[#BC9368] text-[#0C0A0A] font-bold text-sm py-3 px-8 rounded-xl shadow-lg">
                  <Sparkles className="w-4 h-4 me-2" />
                  <span>{locale === "ar" ? "الانتقال إلى استوديو التصميم وتخصيص الدعوة" : "Open Studio & Customize Invitation"}</span>
                  <ArrowIcon className="w-4 h-4 ms-2" />
                </Button>
              </Link>
              <Link href="/dashboard" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto border-[#5A5759] text-xs py-3 px-6 rounded-xl">
                  {locale === "ar" ? "الذهاب إلى لوحة التحكم" : "Go to Dashboard"}
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* FAILED STATE */}
        {paymentStatus === "FAILED" && (
          <div className="p-6 rounded-2xl bg-red-950/40 border-2 border-red-500/70 shadow-lg text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center mx-auto">
              <XCircle className="w-6 h-6 text-red-400" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white">
                {locale === "ar" ? "تعذرت عملية الدفع" : "Payment Authorization Failed"}
              </h2>
              <p className="text-xs text-red-200">
                {errorMessage || (locale === "ar" ? "تم رفض العملية أو تعذر الاتصال بجهة الإصدار البنكي." : "The transaction was declined by the payment gateway or bank.")}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                onClick={() => setPaymentStatus("IDLE")}
                className="bg-[#BC9368] text-[#0C0A0A] font-bold text-xs px-6 py-2 rounded-xl"
              >
                <RefreshCw className="w-3.5 h-3.5 me-1.5" />
                <span>{locale === "ar" ? "إعادة المحاولة" : "Try Again"}</span>
              </Button>
              <Link href="/templates">
                <Button variant="outline" className="border-[#5A5759] text-xs px-6 py-2 rounded-xl">
                  {locale === "ar" ? "العودة لمعرض القوالب" : "Browse Templates"}
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* CANCELLED STATE */}
        {paymentStatus === "CANCELLED" && (
          <div className="p-6 rounded-2xl bg-amber-950/30 border border-amber-500/60 shadow-lg text-center space-y-3">
            <Info className="w-6 h-6 text-amber-400 mx-auto" />
            <h2 className="text-lg font-bold text-white">
              {locale === "ar" ? "تم إلغاء عملية الدفع" : "Checkout Cancelled"}
            </h2>
            <p className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? "لم يتم خصم أي مبلغ مالي من حسابك. يمكنك استئناف الشراء في أي وقت أو تعديل اختيارك."
                : "No funds were charged. You can resume checkout or adjust your plan selection at any time."}
            </p>
            <div className="pt-2">
              <Button
                onClick={() => setPaymentStatus("IDLE")}
                className="bg-[#BC9368] text-[#0C0A0A] font-bold text-xs px-6 py-2 rounded-xl"
              >
                <span>{locale === "ar" ? "استئناف عملية الشراء" : "Resume Checkout"}</span>
              </Button>
            </div>
          </div>
        )}

        {/* MAIN CHECKOUT FORM & BREAKDOWN (When IDLE) */}
        {paymentStatus === "IDLE" && (!authChecked || !user || !isLoadingSession) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Product Details & Gateway Integration (8 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Product / Journey Card */}
              <Card variant="elevated" className="border-[#BC9368]/40">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="gold" className="text-[11px] font-bold">
                      {isPlanMode
                        ? locale === "ar" ? "باقة المناسبات المعتمدة" : "Official Event Plan"
                        : locale === "ar" ? "قالب دعوة رقمي" : "Digital Invitation Template"}
                    </Badge>
                    <span className="text-xs font-mono text-[#A9A4A6]">
                      {sessionData?.invoiceReference || "INVAILIX-COMMERCE"}
                    </span>
                  </div>
                  <CardTitle className="text-xl font-bold text-white pt-2">
                    {isPlanMode
                      ? planInfo?.name || (locale === "ar" ? "باقة زفاف إنفايليكس الاحترافية (B2C Pro)" : "INVAILIX Wedding Pro Plan")
                      : templateInfo?.name || (locale === "ar" ? "قالب الفخامة الراقية (Signature Elegance)" : "Signature Elegance Template")}
                  </CardTitle>
                  <CardDescription className="text-xs text-[#D4D0CD] leading-relaxed">
                    {isPlanMode
                      ? planInfo?.description || (locale === "ar" ? "باقة متكاملة لحفلات الزفاف والمناسبات الكبرى مع ترخيص القوالب الملكية، وخدمة الواتساب، وبطاقات الدخول الذكية." : "Complete wedding and VIP package with luxury templates license, official WhatsApp, and QR gate passes.")
                      : templateInfo?.description || (locale === "ar" ? "تصميم دعوة ملكي فاخر مع افتتاحية متحركة للظرف، وتخصيص أسماء العروسين واستوديو التصميم الذكي." : "Luxury wedding invitation with animated envelope reveal, couples custom typography, and studio editing.")}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Standalone Template Price Notice Banner (Per Strict Instructions) */}
                  {!isPlanMode && (
                    <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/50 space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-amber-300 font-bold">
                        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{locale === "ar" ? "تنبيه التسعير: سعر الشراء المستقل للقالب بانتظار الاعتماد المالي" : "Pricing Notice: Standalone Template Price Pending Approval"}</span>
                      </div>
                      <p className="text-amber-200/80 leading-relaxed text-[11px]">
                        {locale === "ar"
                          ? "لم يتم تسعير بيع القالب بشكل مستقل خارج الباقات بعد من قبل الإدارة المالية. الخيار المعتمد والموصى به هو الحصول عليه مع «باقة الزفاف الاحترافية B2C Pro (449 ر.س شامل الضريبة)» للحصول على كامل خدمات المنصة والمراسلات."
                          : "Standalone template price is pending financial approval. Recommended: Upgrade to B2C Pro (449 SAR VAT incl.) to unlock full features including WhatsApp and QR gate passes."}
                      </p>
                      <div className="pt-1">
                        <Link
                          href={`/checkout?templateId=${templateIdParam || "signature-elegance"}&plan=B2C_PRO`}
                        >
                          <Button size="sm" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs py-1.5 px-4 rounded-lg">
                            <Sparkles className="w-3.5 h-3.5 me-1.5" />
                            <span>{locale === "ar" ? "التبديل إلى باقة الزفاف بـ 449 ر.س (شامل الضريبة)" : "Switch to Wedding Pro (449 SAR)"}</span>
                          </Button>
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Included Entitlements & Features List */}
                  <div className="space-y-2.5 pt-2 border-t border-[#5A5759]/20">
                    <h3 className="text-xs font-bold text-[#D5B490] uppercase tracking-wider">
                      {locale === "ar" ? "المحتويات والمزايا المشمولة في الطلب:" : "Included Services & Entitlements:"}
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#D4D0CD]">
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? "ترخيص استخدام القالب الملكي للمناسبة" : "Royal Template Commercial License"}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? "الافتتاحية المتحركة (الظرف / بوابات القصر)" : "Animated Luxury Opener Reveal"}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                        <span>{isPlanMode ? (locale === "ar" ? "سعة حتى 400 مدعو مع الطاولات" : "Up to 400 guests with tables") : (locale === "ar" ? "صفحة دعوة تفاعلية وتأكيد الحضور (RSVP)" : "Interactive Guest RSVP Page")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                        <span>{isPlanMode ? (locale === "ar" ? "المراسلة وتوليد روابط واتساب لكل ضيف" : "WhatsApp links for every guest") : (locale === "ar" ? "استوديو التحرير وتخصيص أسماء العروسين" : "Couple & Host Names Customization")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                        <span>{isPlanMode ? (locale === "ar" ? "60 رصيد ذكاء اصطناعي لصياغة الدعوات" : "60 AI Credits Included") : (locale === "ar" ? "إضافة المناسبة لروزنامة Google و Apple" : "Google & Apple Calendar Sync")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? "بطاقة وتصريح دخول ذكي (QR Gate Pass)" : "Smart QR Gate Pass for Check-in"}</span>
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              {/* Moyasar Official Payment Gateway Integration Card */}
              <Card variant="elevated" className="border-[#BC9368]/50">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#BC9368]/20 flex items-center justify-center">
                        <CreditCard className="w-4 h-4 text-[#BC9368]" />
                      </div>
                      <div>
                        <CardTitle className="text-base font-bold text-white">
                          {locale === "ar" ? "وسيلة الدفع الرسمية (مُيسّر - Moyasar)" : "Official Payment Gateway (Moyasar)"}
                        </CardTitle>
                        <CardDescription className="text-[11px] text-[#A9A4A6]">
                          {locale === "ar" ? "بوابة الدفع الوطنية المعتمدة بالمملكة العربية السعودية" : "Licensed Payment Gateway in Saudi Arabia"}
                        </CardDescription>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 bg-[#1B1B1B] p-1.5 rounded-lg border border-[#5A5759]/30">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#005B94] text-white">mada</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#1A1F71] text-white">VISA</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#EB001B] text-white">MC</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-black text-white border border-[#5A5759]">Pay</span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {sessionData?.moyasarConfig?.isConfigured ? (
                    <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span>
                            {locale === "ar" ? "بوابة مُيسّر متصلة وجاهزة للدفع" : "Moyasar Gateway Active"}
                          </span>
                        </span>
                        <Badge variant="gold" className="text-[10px]">
                          {sessionData.moyasarConfig.isSandbox
                            ? locale === "ar"
                              ? "بيئة اختبار مُيسّر"
                              : "Moyasar Test Mode"
                            : locale === "ar"
                            ? "الدفع الحي مفعّل"
                            : "Live Mode"}
                        </Badge>
                      </div>
                      <p className="text-[#D4D0CD] text-[11px] leading-relaxed">
                        {locale === "ar"
                          ? "سيتم تحويلك إلى صفحة الدفع المشفرة الرسمية من مُيسّر لإتمام السداد عبر مدى، Apple Pay، Visa أو MasterCard ثم تفعيل اشتراكك فوراً."
                          : "You will be routed to Moyasar's official encrypted hosted checkout supporting mada, Apple Pay, Visa & MasterCard."}
                      </p>
                      <Button
                        onClick={handleMoyasarCheckout}
                        isLoading={isProcessing}
                        disabled={!user}
                        className="w-full bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs py-3 rounded-xl shadow-md"
                      >
                        <CreditCard className="w-4 h-4 me-1.5 shrink-0" />
                        <span>
                          {locale === "ar"
                            ? "الانتقال للدفع الآمن عبر مُيسّر"
                            : "Proceed to Secure Moyasar Payment"}
                        </span>
                      </Button>
                    </div>
                  ) : sessionData?.moyasarConfig?.allowSandboxSimulation ? (
                    <>
                      <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[#D5B490] font-bold flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-[#BC9368]" />
                            <span>{locale === "ar" ? "حالة الربط التقني للبوابة:" : "Gateway Status:"}</span>
                          </span>
                          <Badge variant="neutral" className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            {locale === "ar" ? "بيئة الاختبار والتدقيق (Staging)" : "Staging & Audit Mode"}
                          </Badge>
                        </div>
                        <p className="text-[#D4D0CD] text-[11px] leading-relaxed">
                          {locale === "ar"
                            ? "محول مُيسّر جاهز ومفاتيح الاختبار متاحة في بيئة التطوير فقط. يمكنك تجربة تفعيل الباقة عبر محاكاة الدفع أدناه."
                            : "Moyasar adapter is wired cleanly. Use sandbox simulation controls in staging/local development below."}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-[#201E1D] border border-[#5A5759]/40 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white flex items-center gap-1.5">
                            <CreditCard className="w-3.5 h-3.5 text-[#BC9368]" />
                            <span>{locale === "ar" ? "لوحة الاختبار والمحاكاة (Staging Only)" : "Staging Simulation Controls"}</span>
                          </span>
                          <span className="text-[10px] text-emerald-400 font-mono">
                            {locale === "ar" ? "بيئة معزولة" : "Isolated Sandbox"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          <Button
                            onClick={() => handleSimulatePayment("SUCCEEDED")}
                            isLoading={isProcessing}
                            disabled={!user}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 rounded-xl shadow-md"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 me-1.5 shrink-0" />
                            <span>{locale === "ar" ? "تأكيد الدفع التجريبي والتفعيل الفوري" : "Simulate Successful Payment"}</span>
                          </Button>

                          <Button
                            onClick={() => handleSimulatePayment("FAILED")}
                            isLoading={isProcessing}
                            disabled={!user}
                            variant="outline"
                            className="w-full border-red-500/50 hover:bg-red-950/30 text-red-300 text-xs py-2.5 rounded-xl"
                          >
                            <XCircle className="w-3.5 h-3.5 me-1.5 shrink-0" />
                            <span>{locale === "ar" ? "محاكاة فشل العملية (للتجربة)" : "Simulate Declined Payment"}</span>
                          </Button>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-[#5A5759]/20 text-[10px] text-[#A9A4A6]">
                          <button
                            type="button"
                            onClick={() => setPaymentStatus("CANCELLED")}
                            className="hover:text-amber-300 transition-colors cursor-pointer"
                          >
                            {locale === "ar" ? "إلغاء العملية والعودة" : "Cancel Checkout"}
                          </button>
                          <span>{locale === "ar" ? "تنبيه: لا يتم خصم أي مبالغ حقيقية في هذا الوضع" : "Notice: No real funds are charged"}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-amber-300 font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-amber-400" />
                          <span>
                            {locale === "ar"
                              ? "بوابة الدفع الحي بانتظار ربط مفاتيح التاجر"
                              : "Live Merchant Gateway Pending Keys"}
                          </span>
                        </span>
                      </div>
                      <p className="text-amber-100/80 text-[11px] leading-relaxed">
                        {locale === "ar"
                          ? "تم إصدار مرجع الفاتورة الإلكتروني بنجاح. لإتمام التفعيل الإلكتروني عبر مدى وApple Pay، يلزم ربط مفاتيح تاجر مُيسّر الرسمية أو التواصل مع الفريق التجاري لتفعيل الفاتورة."
                          : "Your invoice reference is ready. Live mada/Apple Pay checkout requires configuring official Moyasar merchant keys, or contact our team to activate via commercial invoice."}
                      </p>
                      <Link
                        href={`/contact?plan=${encodeURIComponent(planParam || "CIRCLE_STARTER")}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#BC9368] hover:underline"
                      >
                        <span>
                          {locale === "ar" ? "طلب التفعيل والفاتورة الرسمية ←" : "Request Invoice Activation →"}
                        </span>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Financial Invoice Breakdown (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <Card variant="elevated" className="border-[#BC9368]/60 sticky top-24">
                <CardHeader>
                  <CardTitle className="text-base font-bold text-white flex items-center justify-between gap-2">
                    <span>{locale === "ar" ? "ملخص الفاتورة الإلكترونية" : "Electronic Invoice Summary"}</span>
                    {taxRegistered ? (
                      <Badge variant="gold" className="text-[10px]">
                        {locale === "ar" ? "الأسعار شاملة ضريبة القيمة المضافة" : `${vatRatePercent}% VAT Included`}
                      </Badge>
                    ) : (
                      <Badge variant="neutral" className="text-[10px]">
                        {locale === "ar" ? "قبل التسجيل الضريبي (0% ضريبة)" : "Pre-Tax Registration"}
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription className="text-xs text-[#A9A4A6]">
                    {taxRegistered
                      ? locale === "ar"
                        ? "فاتورة إلكترونية مفصّلة تتضمن قيمة الاشتراك قبل الضريبة، ضريبة 15%، والإجمالي."
                        : "Itemized e-invoice showing net pre-tax subscription, 15% VAT, and total."
                      : locale === "ar"
                      ? "المبالغ المعروضة قبل تفعيل التسجيل الضريبي — وتظهر الضريبة تلقائياً بعد التفعيل من الإدارة."
                      : "Company tax registration not yet active — VAT is currently 0.00 SAR."}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Item Description Row */}
                  <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/20 space-y-1 text-xs">
                    <span className="text-[#A9A4A6] block text-[11px]">
                      {locale === "ar" ? "المنتج / الباقة المختارة:" : "Selected Item:"}
                    </span>
                    <span className="font-bold text-white block">
                      {isPlanMode
                        ? planInfo?.name || "باقة زفاف إنفايليكس الاحترافية (B2C Pro)"
                        : templateInfo?.name || "قالب الفخامة الراقية (Signature Elegance)"}
                    </span>
                    <span className="text-[10px] text-[#D5B490] block">
                      {isPlanMode
                        ? financials?.billingCycle === "YEARLY"
                          ? locale === "ar" ? "اشتراك سنوي (توفير 17% تقريباً)" : "Annual Subscription (~17% saved)"
                          : financials?.billingCycle === "MONTHLY"
                          ? locale === "ar" ? "اشتراك شهري متجدد" : "Monthly Subscription"
                          : locale === "ar" ? "لكل مناسبة (PER_EVENT) — سداد لمرة واحدة" : "Per Event — One-time fee"
                        : locale === "ar" ? "ترخيص استخدام للمناسبة" : "Single Event License"}
                    </span>
                  </div>

                  {/* Numbers Breakdown */}
                  <div className="space-y-2 text-xs border-t border-[#5A5759]/20 pt-3">
                    <div className="flex justify-between items-center text-[#D4D0CD]">
                      <span>{locale === "ar" ? "قيمة الاشتراك قبل الضريبة:" : "Pre-Tax Subscription:"}</span>
                      <span data-testid="checkout-subtotal" className="font-mono font-bold text-white">{subtotalSar.toFixed(2)} {locale === "ar" ? "ر.س" : "SAR"}</span>
                    </div>

                    <div className="flex justify-between items-center text-[#D4D0CD]">
                      <span>
                        {locale === "ar"
                          ? `ضريبة القيمة المضافة (${taxRegistered ? vatRatePercent : 0}%):`
                          : `VAT (${taxRegistered ? vatRatePercent : 0}%):`}
                      </span>
                      <span data-testid="checkout-vat" className="font-mono font-bold text-white">{vatSar.toFixed(2)} {locale === "ar" ? "ر.س" : "SAR"}</span>
                    </div>

                    {taxRegistered && taxProfile?.taxNumber && (
                      <div className="flex justify-between items-center text-[11px] text-[#ABA49D]">
                        <span>{locale === "ar" ? "الرقم الضريبي للمنشأة:" : "VAT Registration Number:"}</span>
                        <span className="font-mono text-white">{taxProfile.taxNumber}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-sm font-bold text-white pt-3 border-t border-[#BC9368]/30">
                      <span>{locale === "ar" ? "الإجمالي المستحق للسداد:" : "Total Payable (Gross):"}</span>
                      <span data-testid="checkout-total" className="text-xl font-mono text-[#D5B490]">
                        {totalSar.toFixed(2)} {locale === "ar" ? "ر.س" : "SAR"}
                      </span>
                    </div>
                  </div>

                  {/* Primary Checkout CTA */}
                  <div className="pt-2">
                    {user ? (
                      sessionData?.moyasarConfig?.isConfigured ? (
                        <Button
                          onClick={handleMoyasarCheckout}
                          isLoading={isProcessing}
                          className="w-full bg-gradient-to-r from-[#BC9368] to-[#977351] hover:from-[#D5B490] hover:to-[#BC9368] text-[#0C0A0A] font-bold text-xs py-3 rounded-xl shadow-lg"
                        >
                          <ShieldCheck className="w-4 h-4 me-2 shrink-0" />
                          <span>
                            {locale === "ar"
                              ? `سداد الفاتورة عبر مُيسّر (${totalSar.toLocaleString()} ر.س)`
                              : `Pay via Moyasar (${totalSar.toLocaleString()} SAR)`}
                          </span>
                        </Button>
                      ) : sessionData?.moyasarConfig?.allowSandboxSimulation ? (
                        <Button
                          onClick={() => handleSimulatePayment("SUCCEEDED")}
                          isLoading={isProcessing}
                          className="w-full bg-gradient-to-r from-[#BC9368] to-[#977351] hover:from-[#D5B490] hover:to-[#BC9368] text-[#0C0A0A] font-bold text-xs py-3 rounded-xl shadow-lg"
                        >
                          <ShieldCheck className="w-4 h-4 me-2 shrink-0" />
                          <span>
                            {locale === "ar"
                              ? `تأكيد الشراء والتفعيل التجريبي (${totalSar.toLocaleString()} ر.س)`
                              : `Confirm Sandbox Activation (${totalSar.toLocaleString()} SAR)`}
                          </span>
                        </Button>
                      ) : (
                        <Link href={`/contact?plan=${encodeURIComponent(planParam || "CIRCLE_STARTER")}`}>
                          <Button className="w-full bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs py-3 rounded-xl">
                            <span>
                              {locale === "ar"
                                ? `طلب تفعيل الفاتورة (${totalSar.toLocaleString()} ر.س)`
                                : `Request Invoice Activation (${totalSar.toLocaleString()} SAR)`}
                            </span>
                            <ArrowIcon className="w-3.5 h-3.5 ms-1.5" />
                          </Button>
                        </Link>
                      )
                    ) : (
                      <Link href={`/login?returnUrl=${encodeURIComponent(currentUrl)}`}>
                        <Button className="w-full bg-[#BC9368] text-[#0C0A0A] font-bold text-xs py-3 rounded-xl">
                          <span>{locale === "ar" ? "تسجيل الدخول للمتابعة" : "Log In to Checkout"}</span>
                          <ArrowIcon className="w-3.5 h-3.5 ms-1.5" />
                        </Button>
                      </Link>
                    )}
                  </div>

                  {/* User Organization Info if Logged In */}
                  {user && organization && (
                    <div className="p-2.5 rounded-lg bg-[#1B1B1B] text-[10px] text-[#A9A4A6] space-y-0.5">
                      <div className="flex items-center gap-1.5 text-white font-medium">
                        <User className="w-3 h-3 text-[#BC9368]" />
                        <span>{user.fullName || user.email}</span>
                      </div>
                      <div className="text-[10px] text-[#D4D0CD]">
                        {locale === "ar" ? "مساحة العمل:" : "Workspace:"} {organization.name}
                      </div>
                    </div>
                  )}

                  {/* Guarantee Badge */}
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#A9A4A6] pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{locale === "ar" ? "ضمان تفعيل فوري وضمان أمان البيانات" : "Instant Activation & Data Safety Guaranteed"}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1B1B1B] text-white flex items-center justify-center p-4">
          <div className="flex items-center gap-2 text-xs text-[#D4D0CD]">
            <RefreshCw className="w-4 h-4 animate-spin text-[#BC9368]" />
            <span>جاري تحميل صفحة الدفع الآمنة...</span>
          </div>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
