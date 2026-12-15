"use client";

import React from "react";
import { Lock, ShieldCheck, ArrowUpRight } from "lucide-react";

export type PaymentLifecycleStatus =
  | "PENDING"
  | "PROCESSING"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED"
  | "REQUIRES_ACTION";

export interface PaymentStateProps {
  status: PaymentLifecycleStatus;
  orderId?: string;
  transactionId?: string;
  amountFormatted?: string;
  errorMessage?: string;
  checkoutUrl?: string;
  onRetry?: () => void;
  onViewTickets?: () => void;
  onBackToEvent?: () => void;
}

export function PaymentProcessingView({ orderId }: { orderId?: string }) {
  return (
    <div className="bg-[#252322] border border-[#BC9368]/30 rounded-2xl p-8 text-center space-y-6 shadow-2xl" dir="rtl">
      <div className="relative w-16 h-16 mx-auto">
        <div className="absolute inset-0 rounded-full border-4 border-[#BC9368]/20 animate-ping"></div>
        <div className="w-16 h-16 rounded-full border-4 border-t-[#BC9368] border-r-[#BC9368] border-b-transparent border-l-transparent animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[#BC9368]">
          ﷼
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-bold text-[#FFFFFF]">جاري معالجة عملية الدفع</h3>
        <p className="text-sm text-[#D4D0CD]">
          يرجى عدم إغلاق هذه الصفحة. جاري التحقق من العملية وتوثيقها عبر بوابة الدفع الآمنة...
        </p>
        {orderId && (
          <p className="text-xs font-mono text-[#D5B490]">رقم الطلب: {orderId}</p>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-[#ABA49D]">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>تشفير بنكي آمن 256-bit</span>
        </span>
        <span>•</span>
        <span>مدى / Apple Pay / Visa</span>
      </div>
    </div>
  );
}

export function PaymentSuccessView({
  orderId,
  transactionId,
  amountFormatted,
  onViewTickets,
}: {
  orderId?: string;
  transactionId?: string;
  amountFormatted?: string;
  onViewTickets?: () => void;
}) {
  return (
    <div className="bg-[#252322] border border-emerald-500/40 rounded-2xl p-8 text-center space-y-6 shadow-2xl" dir="rtl">
      <div className="w-16 h-16 mx-auto rounded-full bg-emerald-950/60 border border-emerald-500/60 text-emerald-400 flex items-center justify-center text-2xl font-bold shadow-lg shadow-emerald-900/30">
        ✓
      </div>

      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-[#FFFFFF]">تم الدفع بنجاح!</h3>
        <p className="text-sm text-[#D4D0CD]">
          تم استلام دفعتك بنجاح وتأكيد حجز التذاكر. نسعد بوجودكم معنا وننتظر تشريفكم.
        </p>
      </div>

      <div className="bg-[#1B1B1B] border border-[#5A5759]/40 rounded-xl p-4 text-xs space-y-2 text-right">
        {amountFormatted && (
          <div className="flex justify-between items-center text-sm font-semibold">
            <span className="text-[#D4D0CD]">المبلغ المدفوع:</span>
            <span className="text-[#BC9368]">{amountFormatted}</span>
          </div>
        )}
        {orderId && (
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#D4D0CD]">رقم الطلب:</span>
            <span className="font-mono text-[#FFFFFF]">{orderId}</span>
          </div>
        )}
        {transactionId && (
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#D4D0CD]">رقم المعاملة:</span>
            <span className="font-mono text-[#FFFFFF]">{transactionId}</span>
          </div>
        )}
      </div>

      <div className="pt-2">
        <button
          onClick={onViewTickets}
          className="w-full py-3 px-6 bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-sm rounded-xl transition shadow-lg shadow-[#BC9368]/20"
        >
          عرض التذاكر وبطاقة الدخول (QR)
        </button>
      </div>
    </div>
  );
}

export function PaymentFailedView({
  errorMessage,
  onRetry,
  onBackToEvent,
}: {
  errorMessage?: string;
  onRetry?: () => void;
  onBackToEvent?: () => void;
}) {
  return (
    <div className="bg-[#252322] border border-red-500/40 rounded-2xl p-8 text-center space-y-6 shadow-2xl" dir="rtl">
      <div className="w-16 h-16 mx-auto rounded-full bg-red-950/60 border border-red-500/60 text-red-400 flex items-center justify-center text-2xl font-bold">
        ✕
      </div>

      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-[#FFFFFF]">تعذر إتمام عملية الدفع</h3>
        <p className="text-sm text-[#D4D0CD]">
          {errorMessage || "نعتذر، لم تتمكن بوابة الدفع من استكمال العملية. يرجى التحقق من بيانات البطاقة أو المحاولة بوسيلة دفع أخرى."}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex-1 py-3 px-6 bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-sm rounded-xl transition"
          >
            إعادة محاولة الدفع
          </button>
        )}
        {onBackToEvent && (
          <button
            onClick={onBackToEvent}
            className="flex-1 py-3 px-6 bg-[#1B1B1B] border border-[#5A5759] hover:border-[#BC9368] text-[#FFFFFF] text-sm rounded-xl transition"
          >
            العودة لصفحة المناسبة
          </button>
        )}
      </div>
    </div>
  );
}

export function PaymentRequiresActionView({
  checkoutUrl,
  onCheckStatus,
}: {
  checkoutUrl?: string;
  onCheckStatus?: () => void;
}) {
  return (
    <div className="bg-[#252322] border border-amber-500/40 rounded-2xl p-8 text-center space-y-6 shadow-2xl" dir="rtl">
      <div className="w-16 h-16 mx-auto rounded-full bg-amber-950/60 border border-amber-500/60 text-amber-400 flex items-center justify-center font-bold">
        <ShieldCheck className="w-7 h-7" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-bold text-[#FFFFFF]">التحقق الإضافي مطلوب (3D Secure)</h3>
        <p className="text-sm text-[#D4D0CD]">
          يتطلب البنك المصدر تأكيد هويتك عبر رمز التحقق (OTP) أو تطبيق البنك.
        </p>
      </div>

      <div className="space-y-3 pt-2">
        {checkoutUrl && (
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-sm rounded-xl transition text-center"
          >
            <span>الانتقال لصفحة توثيق البنك</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        )}
        {onCheckStatus && (
          <button
            onClick={onCheckStatus}
            className="w-full py-2.5 px-4 bg-[#1B1B1B] border border-[#5A5759] hover:border-[#BC9368] text-xs text-[#FFFFFF] rounded-xl transition"
          >
            تحديث حالة الدفع
          </button>
        )}
      </div>
    </div>
  );
}

export function PaymentStatusCard(props: PaymentStateProps) {
  switch (props.status) {
    case "PROCESSING":
    case "PENDING":
      return <PaymentProcessingView orderId={props.orderId} />;
    case "SUCCEEDED":
      return (
        <PaymentSuccessView
          orderId={props.orderId}
          transactionId={props.transactionId}
          amountFormatted={props.amountFormatted}
          onViewTickets={props.onViewTickets}
        />
      );
    case "FAILED":
    case "CANCELLED":
      return (
        <PaymentFailedView
          errorMessage={props.errorMessage}
          onRetry={props.onRetry}
          onBackToEvent={props.onBackToEvent}
        />
      );
    case "REQUIRES_ACTION":
      return (
        <PaymentRequiresActionView
          checkoutUrl={props.checkoutUrl}
          onCheckStatus={props.onRetry}
        />
      );
    default:
      return null;
  }
}
