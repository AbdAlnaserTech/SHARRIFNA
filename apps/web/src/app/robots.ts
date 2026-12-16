import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const isStaging =
    process.env.APP_ENV === "staging" ||
    process.env.NEXT_PUBLIC_ENVIRONMENT === "staging";

  if (isStaging) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/dashboard/"],
    },
    sitemap: `${process.env.NEXT_PUBLIC_APP_URL || "https://sharrifna.vercel.app"}/sitemap.xml`,
  };
}
