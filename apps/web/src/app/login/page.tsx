"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@sharrifna/ui";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";

function LoginForm() {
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

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "فشل تسجيل الدخول");
      }

      const hasExplicitRedirect = Boolean(
        searchParams.get("returnUrl") || searchParams.get("redirect") || templateIdParam
      );
      if (hasExplicitRedirect) {
        router.push(safeRedirect);
        return;
      }

      const pRole = json?.data?.user?.platformRole;
      const orgRole = json?.data?.user?.role || json?.data?.organization?.role;
      if (pRole === "SUPER_ADMIN" || pRole === "ADMIN") {
        router.push("/admin");
      } else if (pRole === "ANALYST") {
        router.push("/analyst");
      } else if (orgRole === "STAFF") {
        router.push("/events");
      } else {
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "البريد الإلكتروني أو كلمة المرور غير صحيحة");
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
          {locale === "ar" ? "تسجيل الدخول إلى حسابك" : "Sign in to your account"}
        </h1>
        <p className="text-xs text-[#D4D0CD] mt-1">
          {locale === "ar" ? "أدخل بياناتك للوصول إلى لوحة التحكم" : "Enter your credentials to access the console"}
        </p>
      </div>

      <Card variant="elevated">
        <CardHeader>
          <CardTitle>{locale === "ar" ? "مرحباً بعودتك" : "Welcome Back"}</CardTitle>
          <CardDescription>
            {locale === "ar" ? "الوصول السريع لجميع مناسباتك وضيوفك" : "Manage your events and guest attendance"}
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
              label={locale === "ar" ? "البريد الإلكتروني" : "Email Address"}
              type="email"
              required
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label={locale === "ar" ? "كلمة المرور" : "Password"}
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="flex items-center justify-between text-xs pt-1">
              <Link href="/forgot-password" className="text-[#BC9368] hover:text-[#D5B490] transition-colors">
                {locale === "ar" ? "نسيت كلمة المرور؟" : "Forgot Password?"}
              </Link>
            </div>

            <Button type="submit" className="w-full mt-2" isLoading={isLoading}>
              {locale === "ar" ? "دخول" : "Sign In"}
              <ArrowIcon className="w-4 h-4 ms-2" />
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-[#D4D0CD]">
            {locale === "ar" ? "ليس لديك حساب؟" : "Don't have an account?"}{" "}
            <Link
              href={safeRedirect !== "/dashboard" ? `/signup?redirect=${encodeURIComponent(safeRedirect)}` : "/signup"}
              className="text-[#BC9368] font-medium hover:underline"
            >
              {locale === "ar" ? "إنشاء حساب جديد" : "Sign Up"}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-xs text-[#D4D0CD]">جاري التحميل...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
