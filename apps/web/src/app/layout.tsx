import type { Metadata } from "next";
import { Tajawal, Inter, Amiri, Playfair_Display, Cormorant_Garamond, Aref_Ruqaa, IBM_Plex_Sans_Arabic, Cinzel, Alexandria } from "next/font/google";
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

const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-aref-ruqaa",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-alexandria",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    (process.env.NEXT_PUBLIC_APP_URL || "https://invailix.vercel.app").replace(/\/+$/, "")
  ),
  title: {
    default: "إنفايليكس | INVAILIX — منصة الدعوات الرقمية الفاخرة وإدارة المناسبات",
    template: "%s | إنفايليكس INVAILIX",
  },
  description:
    "صمّم دعوتك الرقمية الفاخرة بالذكاء الاصطناعي مع فيديوهات تفاعلية، تأكيد حضور فوري، بطاقات QR، وإدارة الضيوف والطاولات للأفراد والشركات.",
  keywords: [
    "INVAILIX",
    "إنفايليكس",
    "دعوات زفاف إلكترونية",
    "دعوة رقمية فاخرة",
    "بطاقة دعوة فيديو",
    "تأكيد حضور QR",
    "دعوات مؤتمرات وشركات",
    "دعوة قدوم مولود",
    "دعوات تخرج",
    "Business Circle",
  ],
  authors: [{ name: "INVAILIX" }],
  creator: "INVAILIX",
  publisher: "INVAILIX",
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "ar_SA",
    alternateLocale: ["en_US"],
    siteName: "إنفايليكس | INVAILIX",
    title: "إنفايليكس | INVAILIX — منصة الدعوات الرقمية الفاخرة",
    description:
      "دعوات رقمية تفاعلية بالفيديو والذكاء الاصطناعي، روابط خاصة لكل ضيف، خرائط، وتأكيد حضور فوري عبر QR.",
    images: [
      {
        url: "/brand/invailix_stacked_gold.png",
        width: 1200,
        height: 630,
        alt: "إنفايليكس | INVAILIX",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "إنفايليكس | INVAILIX — منصة الدعوات الرقمية الفاخرة",
    description:
      "صمّم دعوتك بالذكاء الاصطناعي وأدر ضيوفك وتأكيد الحضور عبر QR بكل أناقة وسهولة.",
    images: ["/brand/invailix_stacked_gold.png"],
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
      className={`${tajawal.variable} ${amiri.variable} ${inter.variable} ${playfair.variable} ${cormorant.variable} ${arefRuqaa.variable} ${ibmPlexArabic.variable} ${cinzel.variable} ${alexandria.variable}`}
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
