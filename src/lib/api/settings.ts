import "server-only";
import { cache } from "react";
import type { EnquiryOption } from "@/types/contact";
import { getPublicApiClient, publicMediaField, safeHref } from "@/lib/api";
import { normalizeEditorMarkup, normalizeEditorText } from "@/lib/api/normalize";

export type LocalizedSetting = { en?: string; ar?: string };
export type PublicSettings = {
  branding: {
    headerLogo: string | null;
    footerLogo: string | null;
    favicon: string | null;
    defaultShareImage: string | null;
  };
  contactInfo: {
    headOffice: LocalizedSetting | null;
    businessHours: LocalizedSetting | null;
    phone: string | null;
    publicEmail: string | null;
    mapLink: string | null;
  };
  socialLinks: Record<string, string | null>;
  footer: {
    tagline: LocalizedSetting | null;
    enquiriesText: LocalizedSetting | null;
    copyright: LocalizedSetting | null;
  };
  enquiryTypes: EnquiryOption[];
};

type ApiRecord = Record<string, unknown>;
type ApiEnvelope<T> = { data?: T };

const placeholders = new Set(["example", "placeholder", "مثال", "نص تجريبي"]);

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function records(value: unknown): ApiRecord[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function cleanText(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value !== "string") return null;
  const text = normalizeEditorText(value);
  const marker = text.toLocaleLowerCase().replace(/[؟?!.,،؛:]+$/g, "").trim();
  return !text ? "" : !placeholders.has(marker) ? text : null;
}

function localized(value: unknown): LocalizedSetting | null {
  if (value === null) return { en: "", ar: "" };
  if (!isRecord(value)) return null;
  const editorText = (raw: unknown): string | null => {
    if (raw === null) return "";
    if (typeof raw !== "string") return null;
    const markup = normalizeEditorMarkup(raw);
    const text = normalizeEditorText(markup);
    if (!text) return "";
    const marker = text.toLocaleLowerCase().replace(/[؟?!.,،؛:]+$/g, "").trim();
    return placeholders.has(marker) ? null : markup;
  };
  const en = editorText(value.en);
  const ar = editorText(value.ar);
  return en !== null || ar !== null ? { en: en ?? undefined, ar: ar ?? undefined } : null;
}

function stringValue(value: unknown, maxLength = 500): string | null {
  const text = cleanText(value);
  if (text === "") return "";
  return text && text.length <= maxLength ? text : null;
}

function media(value: unknown): string | null {
  return publicMediaField(value);
}

function externalUrl(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value === "string" && !value.trim()) return "";
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  return safe && /^https?:\/\//i.test(safe) ? safe : null;
}

function email(value: unknown): string | null {
  const candidate = stringValue(value, 255);
  if (candidate === "") return "";
  return candidate && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate) ? candidate : null;
}

function enquiryTypes(value: unknown, locale: string): EnquiryOption[] {
  return records(value).flatMap((item) => {
    const slug = typeof item.slug === "string" && /^[a-z0-9][a-z0-9-]{0,119}$/i.test(item.slug) ? item.slug : null;
    const name = localized(item.name);
    if (!slug || !name) return [];
    const title = (locale === "ar" ? name.ar ?? name.en : name.en ?? name.ar) ?? slug;
    if (!title) return [];
    const description = localized(item.description);
    return [{
      slug,
      title,
      body: (locale === "ar" ? description?.ar ?? description?.en : description?.en ?? description?.ar) ?? "",
    }];
  });
}

export const getPublicSettings = cache(async (locale = "en"): Promise<PublicSettings | null> => {
  try {
    const response = await getPublicApiClient().get<ApiEnvelope<unknown>>(
      "/api/v1/public/settings",
      { headers: { Accept: "application/json" } },
    );
    const data = response.data?.data;
    if (!isRecord(data)) return null;

    const branding = isRecord(data.branding) ? data.branding : {};
    const contactInfo = isRecord(data.contactInfo) ? data.contactInfo : {};
    const footer = isRecord(data.footer) ? data.footer : {};
    const rawSocialLinks = isRecord(data.socialLinks) ? data.socialLinks : {};

    return {
      branding: {
        headerLogo: media(branding.headerLogo),
        footerLogo: media(branding.footerLogo),
        favicon: media(branding.favicon),
        defaultShareImage: media(branding.defaultShareImage),
      },
      contactInfo: {
        headOffice: localized(contactInfo.headOffice),
        businessHours: localized(contactInfo.businessHours),
        phone: stringValue(contactInfo.phone, 80),
        publicEmail: email(contactInfo.publicEmail),
        mapLink: externalUrl(contactInfo.mapLink),
      },
      socialLinks: Object.fromEntries(
        Object.entries(rawSocialLinks).map(([key, value]) => [key, externalUrl(value)]),
      ),
      footer: {
        tagline: localized(footer.tagline),
        enquiriesText: localized(footer.enquiriesText),
        copyright: localized(footer.copyright),
      },
      enquiryTypes: enquiryTypes(data.enquiryTypes, locale),
    };
  } catch (error) {
    console.warn("[api/public-settings] using existing page defaults:", (error as Error).message);
    return null;
  }
});
