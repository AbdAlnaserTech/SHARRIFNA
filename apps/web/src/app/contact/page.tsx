"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from "@sharrifna/ui";
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare, ArrowRight, ArrowLeft, Building2 } from "lucide-react";

export default function ContactPage() {
  const { locale, direction } = useDirection();
  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  const [isEnterpriseQuote, setIsEnterpriseQuote] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    sector: "PRIVATE_SOCIAL",
    subject: "",
    message: "",
  });

  const [planCode, setPlanCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const plan = params.get("plan");
      if (plan) setPlanCode(plan);
      if (plan === "CIRCLE_ENTERPRISE" || plan === "B2B_ENTERPRISE") {
        setIsEnterpriseQuote(true);
        setFormData((prev) => ({
          ...prev,
          sector: "CORPORATE",
          subject:
            locale === "ar"
              ? "طلب عرض سعر — باقة Circle Enterprise (دائرة الأعمال)"
              : "Quote Request — Circle Enterprise Plan",
          message:
            prev.message ||
            (locale === "ar"
              ? "نرغب في طلب عرض سعر مخصص لباقة Circle Enterprise (الاشتراك السنوي يبدأ من 34,990 ريال). عدد الفعاليات المتوقعة: ... ، عدد الضيوف/المقاعد: ..."
              : "We would like to request a custom agreement quote for Circle Enterprise (annual subscription starting from 34,990 SAR). Expected events: ..., Expected VIP seats: ..."),
        }));
      }
    } catch {
      // Ignore query errors
    }
  }, [locale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/v1/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          planCode,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setSubmitError(
          json?.error?.message ||
            (locale === "ar" ? "تعذر إرسال الطلب، يرجى التحقق من الحقول وإعادة المحاولة" : "Failed to submit inquiry")
        );
        return;
      }
      setSubmittedRef(json.data?.inquiry?.id || null);
      setSubmitted(true);
    } catch {
      setSubmitError(locale === "ar" ? "خطأ في الاتصال بالخادم، يرجى المحاولة مجدداً" : "Network error submitting inquiry");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-10">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#D5B490] hover:text-[#FFFFFF] transition-colors"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
          </Link>
        </div>

        <div className="space-y-3 text-start">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <MessageSquare className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "فريق الدعم والعمليات" : "Support & Operations"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "تواصل مع فريق إنفايليكس" : "Contact INVAILIX Support"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed max-w-2xl">
            {locale === "ar"
              ? "نحن هنا لمساعدتكم في تنظيم وتأمين فعالياتكم بأعلى معايير الضيافة والتقنية. فريقنا متواجد على مدار الساعة لخدمة المنظمين وأصحاب المناسبات."
              : "We are here to support your event orchestration with high hospitality standards and robust technology. Reach out to our Riyadh-based support team."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-start">
          {/* Contact Details Cards */}
          <div className="space-y-4">
            <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#FFFFFF]">{locale === "ar" ? "البريد الإلكتروني" : "Email Inquiries"}</h3>
                    <p className="text-xs text-[#D5B490] font-mono mt-0.5">support@invailix.com</p>
                    <p className="text-[11px] text-[#ABA49D]">enterprise@invailix.com</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#FFFFFF]">{locale === "ar" ? "الدعم التشغيلي للفعاليات" : "Operations Hotline"}</h3>
                    <p className="text-xs text-[#D5B490] font-mono mt-0.5">+966 11 000 0000</p>
                    <p className="text-[11px] text-[#ABA49D]">{locale === "ar" ? "أيام الفعاليات النشطة" : "Active Event Support"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#FFFFFF]">{locale === "ar" ? "المقر الرئيسي" : "Headquarters"}</h3>
                    <p className="text-xs text-[#D4D0CD] mt-0.5">
                      {locale === "ar" ? "طريق الملك فهد، حي الصحافة، الرياض، المملكة العربية السعودية" : "King Fahd Road, Al-Sahafa, Riyadh, KSA"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Form Container */}
          <div className="lg:col-span-2">
            <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
              <CardHeader>
                <CardTitle className="text-lg text-[#FFFFFF] flex items-center gap-2">
                  {isEnterpriseQuote && <Building2 className="w-5 h-5 text-[#BC9368]" />}
                  <span>
                    {isEnterpriseQuote
                      ? locale === "ar"
                        ? "طلب عرض سعر — باقة Circle Enterprise"
                        : "Request Custom Quote — Circle Enterprise"
                      : locale === "ar"
                      ? "إرسال رسالة مباشرة للمنظومة"
                      : "Submit an Inquiry"}
                  </span>
                </CardTitle>
                {isEnterpriseQuote && (
                  <p className="text-xs text-[#E5C794] mt-1">
                    {locale === "ar"
                      ? "الاشتراك حسب الاتفاق والتخصيص المؤسسي (الاشتراك السنوي يبدأ من 34,990 ريال)."
                      : "Bespoke institutional agreement (annual subscription starts from 34,990 SAR)."}
                  </p>
                )}
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="p-8 text-center space-y-4">
                    <CheckCircle2 className="w-12 h-12 text-[#34C759] mx-auto" />
                    <h3 className="text-lg font-bold text-[#FFFFFF]">
                      {locale === "ar" ? "تم استلام رسالتكم بنجاح" : "Message Received Successfully"}
                    </h3>
                    <p className="text-xs text-[#D4D0CD] max-w-md mx-auto">
                      {locale === "ar"
                        ? "شكراً لتواصلكم مع إنفايليكس. تم تسجيل طلبكم وحفظه لدى فريق المبيعات والعمليات وسيتم التواصل معكم قريباً."
                        : "Thank you for contacting INVAILIX. Your inquiry has been logged for our operations & commercial team."}
                    </p>
                    {submittedRef && (
                      <div className="inline-block px-3 py-1.5 rounded-lg bg-[#1B1B1B] border border-[#BC9368]/30 text-[11px] font-mono text-[#D5B490]">
                        {locale === "ar" ? "رقم الطلب المرجعي:" : "Reference:"} {submittedRef}
                      </div>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSubmitted(false)}
                      className="text-xs border-[#BC9368]/50 text-[#D5B490]"
                    >
                      {locale === "ar" ? "إرسال استفسار آخر" : "Submit Another Inquiry"}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                    {submitError && (
                      <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs">
                        {submitError}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label={locale === "ar" ? "الاسم الكامل *" : "Full Name *"}
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={locale === "ar" ? "سعادة / الأستاذ..." : "Your name..."}
                      />
                      <Input
                        label={locale === "ar" ? "البريد الإلكتروني *" : "Email Address *"}
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="name@company.com"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label={locale === "ar" ? "رقم الجوال (السعودية)" : "Mobile Number (KSA)"}
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="05XXXXXXXX"
                      />
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-[#D4D0CD]">
                          {locale === "ar" ? "قطاع الفعالية" : "Event Sector"}
                        </label>
                        <select
                          value={formData.sector}
                          onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                          className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-xl p-2.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                        >
                          <option value="PRIVATE_SOCIAL">{locale === "ar" ? "الأفراد والمناسبات الخاصة (أعراس)" : "Private & Weddings"}</option>
                          <option value="CORPORATE">{locale === "ar" ? "فعاليات الشركات والمؤسسات" : "Corporate Events"}</option>
                          <option value="CONFERENCES_EXPOS">{locale === "ar" ? "المؤتمرات والمعارض" : "Conferences & Expos"}</option>
                          <option value="TOURISM_HOSPITALITY">{locale === "ar" ? "السياحة والضيافة" : "Tourism & Hospitality"}</option>
                          <option value="FESTIVALS_ENTERTAINMENT">{locale === "ar" ? "المهرجانات والترفيه" : "Festivals & Live Shows"}</option>
                          <option value="CINEMA_EVENTS">{locale === "ar" ? "قطاع السينما (عروض أولى)" : "Cinema Premieres"}</option>
                          <option value="THEATRE_PERFORMING_ARTS">{locale === "ar" ? "المسرح والفنون الأدائية" : "Theatre & Arts"}</option>
                        </select>
                      </div>
                    </div>

                    <Input
                      label={locale === "ar" ? "موضوع الاستفسار *" : "Subject *"}
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder={locale === "ar" ? "استفسار حول باقات الفعاليات أو الدعم الفني" : "Inquiry regarding plans or technical support"}
                    />

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-[#D4D0CD]">
                        {locale === "ar" ? "نص الرسالة *" : "Message Details *"}
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder={locale === "ar" ? "تفاصيل الفعالية، التوقيت المتوقع، وعدد الحضور..." : "Event specifications, expected attendees, and questions..."}
                        className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-xl p-3 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      isLoading={isSubmitting}
                      className="w-full py-2.5 text-xs font-bold bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
                    >
                      <Send className="w-3.5 h-3.5 me-1.5" />
                      <span>{locale === "ar" ? "إرسال الرسالة إلى الفريق" : "Send Inquiry"}</span>
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
