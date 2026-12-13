import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { metadataBase, localePath } from "@/lib/seo";

/** All 7 pages × 2 locales, each with its hreflang alternates (incl. x-default → Arabic). */
const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "about", priority: 0.8, changeFrequency: "monthly" },
  { path: "solutions", priority: 0.9, changeFrequency: "monthly" },
  { path: "industries", priority: 0.8, changeFrequency: "monthly" },
  { path: "partners", priority: 0.7, changeFrequency: "monthly" },
  { path: "resources", priority: 0.6, changeFrequency: "weekly" },
  { path: "contact", priority: 0.7, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (p: string) => new URL(p, metadataBase).toString();
  const lastModified = new Date();
  return PAGES.flatMap(({ path, priority, changeFrequency }) => {
    const languages: Record<string, string> = Object.fromEntries(routing.locales.map((l) => [l, abs(localePath(l, path))]));
    languages["x-default"] = abs(localePath(routing.defaultLocale, path));
    return routing.locales.map((locale) => ({
      url: abs(localePath(locale, path)),
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}
