import type { MetadataRoute } from "next";
import { launchedFlavours } from "@/lib/flavours";
import { site } from "@/lib/site";

/** /sitemap.xml — every public page, so search engines can find them. Coming-soon flavours are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: site.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/flavours`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...launchedFlavours.map((f) => ({
      url: `${site.url}/flavours/${f.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${site.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
  ];
}
