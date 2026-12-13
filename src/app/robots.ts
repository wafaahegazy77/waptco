import type { MetadataRoute } from "next";
import { SITE_URL, isIndexable } from "@/lib/seo";

/** Crawling is only allowed once NEXT_PUBLIC_SITE_URL is the real https origin (see lib/seo.ts). */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
