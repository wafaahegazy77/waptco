import type { MetadataRoute } from "next";
import { SITE_URL, isIndexable } from "@/lib/seo";

// Crawlers need to read the noindex tag on preview pages.
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable) return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
