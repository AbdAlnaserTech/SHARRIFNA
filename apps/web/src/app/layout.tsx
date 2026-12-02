import type { Metadata } from "next";
import "./globals.css";
import { DirectionProvider } from "@/providers/DirectionProvider";
import { StagingBanner } from "@/components/StagingBanner";

export const metadata: Metadata = {
  title: "إنفايليكس | INVAILIX — AI-Native EventTech Platform",
  description: "صمّم دعوتك بالذكاء الاصطناعي، وأدر ضيوفك وتفاصيل مناسبتك بكل سهولة.",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "إنفايليكس | INVAILIX",
    description: "صمّم دعوتك بالذكاء الاصطناعي، وأدر ضيوفك وتفاصيل مناسبتك بكل سهولة.",
    images: [{ url: "/brand/invailix_stacked_gold.png" }],
  },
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
          href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800;900&family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Amiri:ital,wght@0,400;0,700;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&display=swap"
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
