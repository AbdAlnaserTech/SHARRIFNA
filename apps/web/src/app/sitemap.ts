import type { MetadataRoute } from "next";
import { CURATED_WEDDING_THEMES, ALL_OCCASION_WORLDS } from "@sharrifna/shared";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://invailix.vercel.app").replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes = [
    "",
    "/templates",
    "/occasions",
    "/business-circle",
    "/pricing",
    "/product",
    "/sectors",
    "/about",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
    "/refund-policy",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/business-circle" || route === "/templates" ? 0.9 : 0.7,
  }));

  const worldEntries: MetadataRoute.Sitemap = ALL_OCCASION_WORLDS.map((w) => ({
    url: `${baseUrl}/occasions/${w.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const templateEntries: MetadataRoute.Sitemap = CURATED_WEDDING_THEMES.map((t) => ({
    url: `${baseUrl}/templates/${t.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticEntries, ...worldEntries, ...templateEntries];
}
