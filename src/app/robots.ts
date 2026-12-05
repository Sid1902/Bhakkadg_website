import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** /robots.txt — search engines may crawl everything except internal/utility routes. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/premiere", "/cart"] },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
