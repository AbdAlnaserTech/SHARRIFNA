"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button } from "@sharrifna/ui";
import { CheckCircle2, AlertCircle, MailCheck, Loader2, ArrowLeft, ArrowRight } from "lucide-react";

function VerifyEmailInner() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const [message, setMessage] = useState<string>(
    token
      ? ""
      : locale === "ar"
      ? "رمز التفعيل غير موجود في الرابط."
      : "Verification token missing from link."
  );

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    async function verify() {
      try {
        const res = await fetch("/api/v1/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && json?.success) {
          setStatus("success");
          setMessage(
            locale === "ar"
              ? "تم تأكيد بريدك الإلكتروني بنجاح. حسابك مفعّل بالكامل."
              : "Your email address has been verified successfully."
          );
        } else {
          setStatus("error");
          setMessage(
            json?.error?.message ||
              (locale === "ar" ? "تعذر تأكيد البريد الإلكتروني، قد يكون الرابط منتهياً." : "Invalid or expired verification token.")
          );
        }
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage(locale === "ar" ? "خطأ في الاتصال بالخادم" : "Network error");
        }
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [token, locale]);

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4" dir={direction}>
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#BC9368] to-[#977351] flex items-center justify-center text-[#0C0A0A]">
              <MailCheck className="w-5 h-5" />
            </div>
            <span className="text-2xl font-bold text-white">{locale === "ar" ? "إنفايليكس" : "INVAILIX"}</span>
          </Link>
        </div>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>{locale === "ar" ? "تأكيد البريد الإلكتروني" : "Email Verification"}</CardTitle>
            <CardDescription>
              {locale === "ar" ? "التحقق من ملكية البريد المرتبط بحسابك" : "Verifying ownership of your account email"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {status === "loading" && (
              <div className="py-8 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin mx-auto" />
                <p className="text-xs text-[#D4D0CD]">
                  {locale === "ar" ? "جارٍ التحقق من الرمز..." : "Verifying token..."}
                </p>
              </div>
            )}

            {status === "success" && (
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <p className="text-sm font-bold text-white">{message}</p>
                <Link href="/dashboard" className="block pt-2">
                  <Button className="w-full bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold">
                    <span>{locale === "ar" ? "الانتقال إلى لوحة التحكم" : "Go to Dashboard"}</span>
                    <ArrowIcon className="w-4 h-4 ms-1.5" />
                  </Button>
                </Link>
              </div>
            )}

            {status === "error" && (
              <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
                <p className="text-xs text-red-200 leading-relaxed">{message}</p>
                <Link href="/login" className="block pt-2">
                  <Button variant="outline" className="w-full border-[#5A5759] text-white">
                    {locale === "ar" ? "العودة لتسجيل الدخول" : "Back to Login"}
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1B1B1B] text-white flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin" />
        </div>
      }
    >
      <VerifyEmailInner />
    </Suspense>
  );
}
