import "server-only";
import { cache } from "react";
import { getPublicApiClient, resolvePublicMediaUrl } from "@/lib/api";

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
  return isObject(value) && (typeof value.en === "string" || typeof value.ar === "string");
}

function media(value: unknown): string | null {
  return typeof value === "string" ? resolvePublicMediaUrl(value) : null;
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
  try {
    const { data } = await getPublicApiClient().get<ApiEnvelope<{
      branding?: { logo?: string | null };
      solutions?: unknown;
    }>>("/api/v1/public/global/header", { headers: { Accept: "application/json" } });
    const payload = data?.data;
    if (!payload) return null;

    const headerSolutions = solutions<ApiHeaderSolution>(payload.solutions).filter(
      (item) => isLocalizedText(item.menuLabel),
    );
    return {
      logo: media(payload.branding?.logo),
      solutions: headerSolutions,
    };
  } catch (error) {
    console.warn("[api/global-header] using local header data:", (error as Error).message);
    return null;
  }
});

export const getPublicFooterData = cache(async (): Promise<PublicFooterData | null> => {
  try {
    const { data } = await getPublicApiClient().get<ApiEnvelope<{
      branding?: { logo?: string | null };
      content?: { tagline?: unknown; enquiriesText?: unknown; copyright?: unknown };
      socialLinks?: unknown;
      solutions?: unknown;
    }>>("/api/v1/public/global/footer", { headers: { Accept: "application/json" } });
    const payload = data?.data;
    if (!payload) return null;

    const rawSocialLinks = isObject(payload.socialLinks) ? payload.socialLinks : {};
    const socialLinks = Object.fromEntries(
      Object.entries(rawSocialLinks).map(([key, value]) => [key, typeof value === "string" ? value : null]),
    );

    return {
      logo: media(payload.branding?.logo),
      tagline: isLocalizedText(payload.content?.tagline) ? payload.content.tagline : null,
      enquiriesText: isLocalizedText(payload.content?.enquiriesText) ? payload.content.enquiriesText : null,
      copyright: isLocalizedText(payload.content?.copyright) ? payload.content.copyright : null,
      socialLinks,
      solutions: solutions<ApiFooterSolution>(payload.solutions),
    };
  } catch (error) {
    console.warn("[api/global-footer] using local footer data:", (error as Error).message);
    return null;
  }
});

export function localizedText(value: LocalizedText | null | undefined, locale: string): string | null {
  if (!value) return null;
  return (locale === "ar" ? value.ar || value.en : value.en || value.ar) || null;
}

/** Accept only a same-page anchor supplied by the public API; other URLs keep the local route. */
export function solutionAnchorHref(anchor: string | null | undefined, fallback: string): string {
  return anchor && /^#[\w-]+$/.test(anchor) ? `/solutions${anchor}` : fallback;
}
