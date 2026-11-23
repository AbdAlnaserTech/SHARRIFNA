"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@sharrifna/ui";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateIdParam = searchParams.get("templateId");
  const rawRedirect =
    searchParams.get("returnUrl") ||
    searchParams.get("redirect") ||
    (templateIdParam ? `/events/new?templateId=${encodeURIComponent(templateIdParam)}` : "/dashboard");
  const safeRedirect = rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "/dashboard";

  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, organizationName }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "فشل إنشاء الحساب");
      }

      router.push(safeRedirect);
    } catch (err: any) {
      setError(err.message || "حدث خطأ غير متوقع");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <Link href="/" className="inline-block group mb-4">
          <BrandLogo variant="stacked" width={130} height={160} />
        </Link>
        <h1 className="text-xl font-semibold text-[#FFFFFF]">
          {locale === "ar" ? "ابدأ رحلتك مع إنفايليكس" : "Create your INVAILIX account"}
        </h1>
        <p className="text-xs text-[#D4D0CD] mt-1">
          {locale === "ar" ? "أنشئ حسابك ومساحة عمل مناسباتك الآن" : "Set up your workspace for luxury event management"}
        </p>
      </div>

      <Card variant="elevated">
        <CardHeader>
          <CardTitle>{locale === "ar" ? "تسجيل حساب جديد" : "Create Account"}</CardTitle>
          <CardDescription>
            {locale === "ar" ? "ابدأ إدارة مناسباتك باحترافية وسهولة" : "Start managing your events with luxury and ease"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-950/30 border border-red-500/40 text-xs text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={locale === "ar" ? "الاسم الكامل" : "Full Name"}
              type="text"
              required
              placeholder="ناصر الحسون"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <Input
              label={locale === "ar" ? "اسم المؤسسة أو العائلة" : "Organization / Family Name"}
              type="text"
              required
              placeholder="مؤسسة الابتكار / عائلة الحسون"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
            />

            <Input
              label={locale === "ar" ? "البريد الإلكتروني" : "Email Address"}
              type="email"
              required
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label={locale === "ar" ? "كلمة المرور (8 خانات على الأقل)" : "Password (min 8 chars)"}
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button type="submit" className="w-full mt-2" isLoading={isLoading}>
              {locale === "ar" ? "إنشاء الحساب ومساحة العمل" : "Create Workspace"}
              <ArrowIcon className="w-4 h-4 ms-2" />
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-[#D4D0CD]">
            {locale === "ar" ? "لديك حساب بالفعل؟" : "Already have an account?"}{" "}
            <Link
              href={safeRedirect !== "/dashboard" ? `/login?redirect=${encodeURIComponent(safeRedirect)}` : "/login"}
              className="text-[#BC9368] font-medium hover:underline"
            >
              {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-xs text-[#D4D0CD]">جاري التحميل...</div>}>
        <SignUpForm />
      </Suspense>
    </div>
  );
}
