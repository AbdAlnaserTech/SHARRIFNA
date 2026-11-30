"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@sharrifna/ui";
import { Sparkles, CheckCircle2, AlertCircle, Lock, ArrowRight, ArrowLeft } from "lucide-react";

function ResetPasswordInner() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [emailMasked, setEmailMasked] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!token) {
        if (active) {
          setChecking(false);
          setTokenValid(false);
        }
        return;
      }
      try {
        const res = await fetch(`/api/v1/auth/reset-password?token=${encodeURIComponent(token)}`);
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (res.ok && json.success && json.data?.valid) {
          setTokenValid(true);
          setEmailMasked(json.data.emailMasked || null);
        } else {
          setTokenValid(false);
          setErrorMsg(json?.error?.message || null);
        }
      } catch {
        if (active) setTokenValid(false);
      } finally {
        if (active) setChecking(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (newPassword.length < 8) {
      setErrorMsg(locale === "ar" ? "كلمة المرور يجب أن تكون 8 أحرف على الأقل" : "Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(locale === "ar" ? "كلمتا المرور غير متطابقتين" : "Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setErrorMsg(
          json?.error?.message ||
            (locale === "ar" ? "تعذر تحديث كلمة المرور، قد يكون الرابط منتهياً" : "Failed to update password")
        );
        return;
      }
      setResetSuccess(true);
    } catch {
      setErrorMsg(locale === "ar" ? "خطأ في الاتصال بالخادم" : "Network error");
    } finally {
      setSubmitting(false);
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
            {locale === "ar" ? "تعيين كلمة مرور جديدة" : "Set a New Password"}
          </h1>
        </div>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#D5B490]" />
              <span>{locale === "ar" ? "إعادة تعيين كلمة المرور" : "Reset Password"}</span>
            </CardTitle>
            <CardDescription>
              {emailMasked
                ? locale === "ar"
                  ? `للحساب: ${emailMasked}`
                  : `Account: ${emailMasked}`
                : locale === "ar"
                ? "أدخل كلمة المرور الجديدة لحسابك"
                : "Enter a new password for your account"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {checking ? (
              <div className="py-8 text-center text-sm text-[#D4D0CD]">
                {locale === "ar" ? "جاري التحقق من صلاحية الرابط..." : "Verifying reset link..."}
              </div>
            ) : resetSuccess ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-12 h-12 rounded-full bg-[#10B981]/20 border border-[#10B981] text-[#6EE7B7] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-sm text-[#FFFFFF] font-semibold">
                  {locale === "ar" ? "تم تحديث كلمة المرور بنجاح!" : "Password updated successfully!"}
                </p>
                <p className="text-xs text-[#D4D0CD]">
                  {locale === "ar"
                    ? "يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة."
                    : "You can now sign in with your new password."}
                </p>
                <Link href="/login" className="block pt-2">
                  <Button className="w-full">
                    {locale === "ar" ? "الانتقال لتسجيل الدخول" : "Go to Sign In"}
                    <ArrowIcon className="w-4 h-4 ms-2" />
                  </Button>
                </Link>
              </div>
            ) : !tokenValid ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-12 h-12 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#FCA5A5] flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <p className="text-sm text-[#FCA5A5]">
                  {locale === "ar"
                    ? "رابط إعادة التعيين غير صالح أو منتهي الصلاحية."
                    : errorMsg || "This password reset link is invalid or has expired."}
                </p>
                <Link href="/forgot-password" className="block pt-2">
                  <Button variant="outline" className="w-full">
                    {locale === "ar" ? "طلب رابط جديد" : "Request a New Link"}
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
                  label={locale === "ar" ? "كلمة المرور الجديدة" : "New Password"}
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />

                <Input
                  label={locale === "ar" ? "تأكيد كلمة المرور" : "Confirm New Password"}
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting
                    ? locale === "ar"
                      ? "جاري التحديث..."
                      : "Updating..."
                    : locale === "ar"
                    ? "حفظ كلمة المرور الجديدة"
                    : "Save New Password"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center">
          Loading...
        </div>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}
