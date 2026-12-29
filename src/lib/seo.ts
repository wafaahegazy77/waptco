import { getPublicSeoData } from "@/lib/api/seo";
import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { getPublicSettings } from "@/lib/api/settings";

// Staging must stay noindex even when it has a valid HTTPS origin.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
export const isIndexable = /^https:\/\//.test(SITE_URL) && !/localhost|127\.0\.0\.1|^https:\/\/waptco\.inspire-sa\.com(?::\d+)?$/i.test(SITE_URL);
export const metadataBase = new URL(SITE_URL || "http://localhost:3000");

export const OG_IMAGE = { url: "/images/shared/og/waptco-og.jpg", width: 1200, height: 630, alt: "WAPTCO — A Tamimi Energy Company" };

/** "about" → "/en/about/" (trailingSlash: true); "" → "/en/" */
export const localePath = (locale: string, path: string) => `/${locale}/${path ? `${path.replace(/^\/|\/$/g, "")}/` : ""}`;

const ogLocale: Record<string, string> = { ar: "ar_SA", en: "en_US" };

export async function pageMetadata({ locale, path, title, description, image }: {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: string | null;
}): Promise<Metadata> {
  const [seo, settings] = await Promise.all([getPublicSeoData(path || "home", locale), getPublicSettings()]);
  const pageTitle = seo?.title || title.trim() || "WAPTCO";
  description = seo?.description || description;
  const brandedTitle = seo?.title || /\bWAPTCO\b/i.test(pageTitle) ? pageTitle : `${pageTitle} | WAPTCO`;
  const shareImage = seo?.image || (image ?? settings?.branding.defaultShareImage ?? null);
  const images = shareImage
    ? [{ url: shareImage, width: 1200, height: 630, alt: brandedTitle }]
    : [OG_IMAGE];
  const url = localePath(locale, path);
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = localePath(l, path);
  languages["x-default"] = localePath(routing.defaultLocale, path);

  return {
    title: brandedTitle,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      siteName: "WAPTCO",
      url,
      title: brandedTitle,
      description,
      locale: ogLocale[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images,
    },
    twitter: { card: "summary_large_image", title: brandedTitle, description, images: shareImage ? [shareImage] : [OG_IMAGE.url] },
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}
