import React from "react";
import { AlertTriangle, Lock, Wrench } from "lucide-react";

export function RateLimitNotice({ retryAfterSeconds, onRetry }: { retryAfterSeconds?: number; onRetry?: () => void }) {
  return (
    <div className="bg-amber-950/40 border border-amber-800/80 rounded-xl p-4 text-right space-y-2" dir="rtl">
      <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>تم تجاوز الحد المسموح من الطلبات</span>
      </div>
      <p className="text-xs text-[#D4D0CD]">
        حرصاً على أمان واستقرار المنصة، تم تقييد المحاولات مؤقتاً. يرجى الانتظار {retryAfterSeconds || 60} ثانية قبل إعادة المحاولة.
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 px-3 py-1.5 bg-[#252322] border border-[#5A5759] text-xs text-[#FFFFFF] rounded-lg hover:border-[#BC9368] transition"
        >
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}

export function SessionExpiredModal({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" dir="rtl">
      <div className="bg-[#252322] border border-[#5A5759] rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl">
        <div className="w-12 h-12 mx-auto rounded-full bg-amber-950/60 border border-amber-800 text-amber-400 flex items-center justify-center font-bold">
          <Lock className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-bold text-[#FFFFFF]">انتهت صلاحية الجلسة</h3>
        <p className="text-xs text-[#D4D0CD]">
          لحماية بياناتك، انتهت مدة الجلسة الحالية. يرجى تسجيل الدخول مجدداً للمتابعة.
        </p>
        <button
          onClick={onLogin}
          className="w-full py-2.5 px-4 bg-[#BC9368] text-black font-semibold text-sm rounded-xl hover:bg-[#D5B490] transition"
        >
          تسجيل الدخول مجدداً
        </button>
      </div>
    </div>
  );
}

export function MaintenanceNotice() {
  return (
    <div className="bg-[#252322] border border-[#BC9368]/40 rounded-xl p-4 text-center space-y-2" dir="rtl">
      <div className="inline-flex items-center justify-center gap-2 text-sm font-bold text-[#BC9368]">
        <Wrench className="w-4 h-4 shrink-0" />
        <span>وضع الصيانة المجدولة</span>
      </div>
      <p className="text-xs text-[#D4D0CD]">
        تخضع المنصة حالياً لأعمال صيانة دورية لتحسين الأداء والأمان. ستعود كافة الخدمات للعمل قريباً.
      </p>
    </div>
  );
}
