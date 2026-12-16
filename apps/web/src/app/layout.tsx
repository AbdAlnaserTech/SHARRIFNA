import type { Metadata } from "next";
import { Tajawal, Inter, Amiri, Playfair_Display, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { DirectionProvider } from "@/providers/DirectionProvider";
import { StagingBanner } from "@/components/StagingBanner";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700", "800", "900"],
  variable: "--font-tajawal",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-amiri",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    (process.env.NEXT_PUBLIC_APP_URL || "https://invailix.vercel.app").replace(/\/+$/, "")
  ),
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
    <html
      lang="ar"
      dir="rtl"
      className={`${tajawal.variable} ${amiri.variable} ${inter.variable} ${playfair.variable} ${cormorant.variable}`}
    >
      <body className="bg-[#1B1B1B] text-[#FFFFFF] antialiased overflow-x-hidden font-sans">
        <DirectionProvider>
          <StagingBanner />
          {children}
        </DirectionProvider>
      </body>
    </html>
  );
}
