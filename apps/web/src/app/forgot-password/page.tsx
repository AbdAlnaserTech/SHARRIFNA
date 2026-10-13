"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@sharrifna/ui";
import { Sparkles, ArrowRight, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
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
              {locale === "ar" ? "شَرِّفنا" : "SHARRIFNA"}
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
                <div className="w-12 h-12 rounded-full bg-[#BC9368]/20 border border-[#BC9368] text-[#D5B490] flex items-center justify-center mx-auto text-xl">
                  ✓
                </div>
                <p className="text-sm text-[#D4D0CD]">
                  {locale === "ar"
                    ? `تم إرسال تعليمات إعادة التعيين إلى ${email}`
                    : `Password reset instructions have been sent to ${email}`}
                </p>
                <Link href="/login">
                  <Button variant="outline" className="w-full mt-4">
                    {locale === "ar" ? "العودة لتسجيل الدخول" : "Back to Sign In"}
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label={locale === "ar" ? "البريد الإلكتروني" : "Email Address"}
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <Button type="submit" className="w-full mt-2">
                  {locale === "ar" ? "إرسال رابط الاستعادة" : "Send Reset Link"}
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
