import "server-only";
import { cache } from "react";
import { getPublicApiClient, publicMediaField, safeHref } from "@/lib/api";
import { getPublicSettings } from "@/lib/api/settings";
import { normalizeEditorMarkup } from "@/lib/api/normalize";

type LocalizedText = { en?: string | null; ar?: string | null };
type ApiHeaderSolution = {
  key?: string;
  anchor?: string;
  name?: LocalizedText;
  menuLabel?: LocalizedText;
};
type ApiFooterSolution = {
  key?: string;
  anchor?: string;
  name?: LocalizedText;
};

type ApiEnvelope<T> = { data?: T };

export type PublicHeaderData = {
  logo: string | null;
  solutions: ApiHeaderSolution[];
};

export type PublicFooterData = {
  logo: string | null;
  tagline: LocalizedText | null;
  enquiriesText: LocalizedText | null;
  copyright: LocalizedText | null;
  socialLinks: Record<string, string | null>;
  solutions: ApiFooterSolution[];
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLocalizedText(value: unknown): value is LocalizedText {
  return isObject(value)
    && ("en" in value || "ar" in value)
    && (value.en === undefined || value.en === null || typeof value.en === "string")
    && (value.ar === undefined || value.ar === null || typeof value.ar === "string");
}

function media(value: unknown): string | null {
  return publicMediaField(value);
}

function externalUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const href = safeHref(value);
  return href && /^https?:\/\//i.test(href) ? href : null;
}

function localizedOr(value: unknown, fallback: LocalizedText | null | undefined): LocalizedText | null {
  if (value === null) return { en: "", ar: "" };
  return isLocalizedText(value) ? value : fallback ?? null;
}

function solutions<T extends { key?: string; anchor?: string; name?: LocalizedText }>(value: unknown): T[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is T =>
      isObject(item) &&
      typeof item.key === "string" &&
      typeof item.anchor === "string" &&
      isLocalizedText(item.name),
  );
}

export const getPublicHeaderData = cache(async (): Promise<PublicHeaderData | null> => {
  const settings = await getPublicSettings();
  try {
    const { data } = await getPublicApiClient().get<ApiEnvelope<{
      branding?: { logo?: string | null };
      solutions?: unknown;
    }>>("/api/v1/public/global/header", { headers: { Accept: "application/json" } });
    const payload = data?.data;
    if (!payload) return settings ? { logo: settings.branding.headerLogo, solutions: [] } : null;

    const headerSolutions = solutions<ApiHeaderSolution>(payload.solutions).filter(
      (item) => isLocalizedText(item.menuLabel),
    );
    return {
      logo: media(payload.branding?.logo) ?? settings?.branding.headerLogo ?? null,
      solutions: headerSolutions,
    };
  } catch (error) {
    console.warn("[api/global-header] using local header data:", (error as Error).message);
    return settings ? { logo: settings.branding.headerLogo, solutions: [] } : null;
  }
});

export const getPublicFooterData = cache(async (): Promise<PublicFooterData | null> => {
  const settings = await getPublicSettings();
  try {
    const { data } = await getPublicApiClient().get<ApiEnvelope<{
      branding?: { logo?: string | null };
      content?: { tagline?: unknown; enquiriesText?: unknown; copyright?: unknown };
      socialLinks?: unknown;
      solutions?: unknown;
    }>>("/api/v1/public/global/footer", { headers: { Accept: "application/json" } });
    const payload = data?.data;
    if (!payload) {
      return settings ? {
        logo: settings.branding.footerLogo,
        tagline: settings.footer.tagline,
        enquiriesText: settings.footer.enquiriesText,
        copyright: settings.footer.copyright,
        socialLinks: settings.socialLinks,
        solutions: [],
      } : null;
    }

    const hasFooterSocialLinks = Object.prototype.hasOwnProperty.call(payload, "socialLinks");
    const rawSocialLinks = isObject(payload.socialLinks) ? payload.socialLinks : {};
    const socialLinkKeys = hasFooterSocialLinks
      ? Object.keys(rawSocialLinks)
      : Object.keys(settings?.socialLinks ?? {});
    const socialLinks = Object.fromEntries(
      socialLinkKeys.map((key) => [
        key,
        hasFooterSocialLinks
          ? externalUrl(rawSocialLinks[key])
          : settings?.socialLinks[key] ?? null,
      ]),
    );

    return {
      logo: media(payload.branding?.logo) ?? settings?.branding.footerLogo ?? null,
      tagline: localizedOr(payload.content?.tagline, settings?.footer.tagline),
      enquiriesText: localizedOr(payload.content?.enquiriesText, settings?.footer.enquiriesText),
      copyright: localizedOr(payload.content?.copyright, settings?.footer.copyright),
      socialLinks,
      solutions: solutions<ApiFooterSolution>(payload.solutions),
    };
  } catch (error) {
    console.warn("[api/global-footer] using local footer data:", (error as Error).message);
    return settings ? {
      logo: settings.branding.footerLogo,
      tagline: settings.footer.tagline,
      enquiriesText: settings.footer.enquiriesText,
      copyright: settings.footer.copyright,
      socialLinks: settings.socialLinks,
      solutions: [],
    } : null;
  }
});

export function localizedText(value: LocalizedText | null | undefined, locale: string): string | null {
  if (!value) return null;
  const preferred = locale === "ar" ? value.ar : value.en;
  const alternate = locale === "ar" ? value.en : value.ar;
  if (preferred !== undefined) return preferred === null ? "" : normalizeEditorMarkup(preferred);
  if (alternate !== undefined) return alternate === null ? "" : normalizeEditorMarkup(alternate);
  return null;
}

/** Accept only a same-page anchor supplied by the public API; other URLs keep the local route. */
export function solutionAnchorHref(anchor: string | null | undefined, fallback: string): string {
  return anchor && /^#[\w-]+$/.test(anchor) ? `/solutions${anchor}` : fallback;
}
