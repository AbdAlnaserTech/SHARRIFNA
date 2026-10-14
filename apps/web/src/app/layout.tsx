import type { Metadata } from "next";
import "./globals.css";
import { DirectionProvider } from "@/providers/DirectionProvider";
import { StagingBanner } from "@/components/StagingBanner";

export const metadata: Metadata = {
  title: "شَرِّفنا | SHARRIFNA — AI-Native EventTech SaaS",
  description: "صمّم دعوات استثنائية بالذكاء الاصطناعي، وأدر تجربة مناسبتك وضيوفك بكل سهولة.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#1B1B1B] text-[#FFFFFF] antialiased overflow-x-hidden">
        <DirectionProvider>
          <StagingBanner />
          {children}
        </DirectionProvider>
      </body>
    </html>
  );
}
