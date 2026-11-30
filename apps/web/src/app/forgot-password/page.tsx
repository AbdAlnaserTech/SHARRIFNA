"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@sharrifna/ui";
import { Sparkles, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, KeyRound } from "lucide-react";

export default function ForgotPasswordPage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [sandboxResetPreviewUrl, setSandboxResetPreviewUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setErrorMsg(
          json?.error?.message ||
            (locale === "ar" ? "تعذر إرسال طلب الاستعادة، تحقق من البريد" : "Failed to submit reset request")
        );
        return;
      }
      setSandboxResetPreviewUrl(json?.data?.sandboxResetPreviewUrl || null);
      setIsSubmitted(true);
    } catch {
      setErrorMsg(locale === "ar" ? "خطأ في الاتصال بالخادم" : "Network error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#BC9368] to-[#977351] flex items-center justify-center text-[#0C0A0A] font-bold">
              <Sparkles className="w-5 h-5 text-[#0C0A0A]" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#FFFFFF]">
              {locale === "ar" ? "إنفايليكس" : "INVAILIX"}
            </span>
          </Link>
          <h1 className="text-xl font-semibold text-[#FFFFFF]">
            {locale === "ar" ? "استعادة كلمة المرور" : "Reset your password"}
          </h1>
        </div>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>{locale === "ar" ? "هل نسيت كلمة المرور؟" : "Forgot Password?"}</CardTitle>
            <CardDescription>
              {locale === "ar"
                ? "أدخل بريدك الإلكتروني وسنرسل لك رابطاً آمناً لتعيين كلمة مرور جديدة"
                : "Enter your email address and we'll send a secure reset link"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isSubmitted ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-12 h-12 rounded-full bg-[#BC9368]/20 border border-[#BC9368] text-[#D5B490] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-sm text-[#D4D0CD] leading-relaxed">
                  {locale === "ar"
                    ? `إذا كان البريد ${email} مسجلاً في المنصة، فقد تم تجهيز رابط آمن لإعادة تعيين كلمة المرور.`
                    : `If an account exists for ${email}, a secure password reset link has been prepared.`}
                </p>

                {sandboxResetPreviewUrl && (
                  <div className="text-start rounded-xl bg-[#065F46]/20 border border-[#10B981]/40 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#6EE7B7]">
                      <KeyRound className="w-4 h-4" />
                      <span>
                        {locale === "ar"
                          ? "معاينة رابط التعيين (وضع التشغيل التجريبي للبريد)"
                          : "Sandbox Email Preview Link (Mock Provider)"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar"
                        ? "بما أن مزوّد البريد يعمل في الوضع التجريبي المحلي، يمكنك فتح الرابط مباشرة لإكمال التجربة:"
                        : "Because the email provider is running in local sandbox mode, you can open the reset link directly:"}
                    </p>
                    <Link
                      href={sandboxResetPreviewUrl}
                      className="block text-xs font-semibold text-[#FDE68A] hover:underline break-all"
                    >
                      {locale === "ar" ? "فتح صفحة تعيين كلمة المرور الجديدة ←" : "Open Reset Password Page →"}
                    </Link>
                  </div>
                )}

                <Link href="/login" className="block pt-2">
                  <Button variant="outline" className="w-full">
                    {locale === "ar" ? "العودة لتسجيل الدخول" : "Back to Sign In"}
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/40 text-xs text-[#FCA5A5] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <Input
                  label={locale === "ar" ? "البريد الإلكتروني" : "Email Address"}
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <Button type="submit" className="w-full mt-2" disabled={loading}>
                  {loading
                    ? locale === "ar"
                      ? "جاري الإرسال..."
                      : "Sending..."
                    : locale === "ar"
                    ? "إرسال رابط الاستعادة"
                    : "Send Reset Link"}
                  <ArrowIcon className="w-4 h-4 ms-2" />
                </Button>

                <div className="text-center pt-2">
                  <Link href="/login" className="text-xs text-[#D4D0CD] hover:text-[#FFFFFF]">
                    {locale === "ar" ? "تذكرت كلمة المرور؟ تسجيل الدخول" : "Remembered your password? Sign In"}
                  </Link>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
