import "server-only";
import { cache } from "react";
import type { ContactFieldCopy, ContactFieldKey, ContactIntroCopy, ContactPageData, EnquiryOption } from "@/types/contact";
import { getPublicApiClient, safeHref } from "@/lib/api";
import { getPublicSettings } from "@/lib/api/settings";
import { localizedPublicText, normalizeEditorMarkup } from "@/lib/api/normalize";

type ApiRecord = Record<string, unknown>;
type ApiSection = { key?: unknown; content?: unknown; external?: unknown; defaultTypeSlug?: unknown };
type ApiEnvelope<T> = { data?: T };

const placeholders = new Set([
  "example", "placeholder", "test", "testing", "description", "details", "help", "introduction", "we will respond", "contact us",
  "مثال", "نص تجريبي", "اختبار", "الوصف", "التفاصيل", "مساعدة", "مقدمة", "سنرد", "تواصل معنا",
]);

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function records(value: unknown): ApiRecord[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function localized(value: unknown, locale: string): string | null {
  return localizedPublicText(value, locale, placeholders);
}

function text(record: ApiRecord, key: string, locale: string): string | null {
  return localized(record[key], locale);
}

function hasField(record: ApiRecord, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function cmsText(record: ApiRecord, keys: string[], locale: string, authoritative: boolean): string | null {
  const key = keys.find((candidate) => hasField(record, candidate));
  return key ? localized(record[key], locale) : authoritative ? "" : null;
}

function paragraph(record: ApiRecord, key: string, locale: string): string | null {
  const value = text(record, key, locale);
  if (value === "") return "";
  return value && value.length >= 24 ? value : null;
}

function contentOf(section: ApiSection | undefined): ApiRecord {
  return isRecord(section?.content) ? section.content : {};
}

function fieldSlug(value: unknown): string | null {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,119}$/i.test(value) ? value : null;
}

function mapFields(value: unknown, locale: string): ContactFieldCopy {
  const aliases: Record<string, ContactFieldKey> = {
    fullName: "fullName",
    organisation: "organisation",
    businessEmail: "email",
    email: "email",
    telephone: "phone",
    phone: "phone",
    countryCity: "location",
    location: "location",
    message: "message",
    technicalDetails: "technicalDetails",
  };
  const fields: ContactFieldCopy = {};
  records(value).forEach((item) => {
    if (typeof item.key !== "string") return;
    const key = aliases[item.key];
    if (!key) return;
    fields[key] = { label: localized(item.label, locale), hint: localized(item.hint, locale) };
  });
  return fields;
}

function setting(value: unknown, locale: string): string | null {
  if (typeof value === "string") return normalizeEditorMarkup(value);
  if (value === null) return "";
  return localized(value, locale);
}

function mapUrl(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value !== "string") return null;
  if (!value.trim()) return "";
  const safe = safeHref(value);
  return safe && /^https?:\/\//i.test(safe) ? safe : null;
}

export const getContactPageData = cache(async (locale: string): Promise<ContactPageData | null> => {
  const publicSettings = await getPublicSettings(locale);
  const fallbackFromSettings = (
    intro: ContactIntroCopy = { title: null, description: null },
    cmsPageAvailable = false,
    privacyBody: string | null = null,
  ): ContactPageData | null => publicSettings || cmsPageAvailable ? {
    intro,
    privacyBody,
    types: publicSettings?.enquiryTypes ?? [],
    defaultType: publicSettings?.enquiryTypes[0]?.slug ?? "",
    steps: [],
    step1Question: null,
    submitLabel: null,
    fields: {},
    settings: {
      headOffice: setting(publicSettings?.contactInfo.headOffice, locale),
      businessHours: setting(publicSettings?.contactInfo.businessHours, locale),
      phone: publicSettings?.contactInfo.phone ?? null,
      publicEmail: publicSettings?.contactInfo.publicEmail ?? null,
      mapLink: publicSettings?.contactInfo.mapLink ?? null,
    },
    sideNotes: { nextTitle: null, nextBody: null, urgentTitle: null, urgentBody: null },
  } : null;

  try {
    const response = await getPublicApiClient().get<ApiEnvelope<{ sections?: unknown }>>(
      "/api/v1/public/pages-home/contact",
      { headers: { Accept: "application/json" } },
    );
    const page = response.data?.data;
    if (!Array.isArray(page?.sections)) return fallbackFromSettings();
    const sections = records(page?.sections) as ApiSection[];

    const section = (key: string) => sections.find((item) => item.key === key);
    const introContent = contentOf(section("intro"));
    const intro: ContactIntroCopy = {
      title: cmsText(introContent, ["title", "heading"], locale, true),
      description: cmsText(introContent, ["description", "intro", "lead", "text"], locale, true),
    };
    const formSection = section("enquiryForm");
    const form = contentOf(formSection);
    const privacyBody = cmsText(form, ["privacyNotice", "privacyNoticeText", "privacyBody", "privacyText", "privacyDescription"], locale, false);
    if (!sections.length) return fallbackFromSettings(intro, true, privacyBody);
    const sideNotes = contentOf(section("sideNotes"));
    const settingsRaw = section("sideNotes")?.external;
    const settings = isRecord(settingsRaw) ? settingsRaw : {};
    const apiOptions = records(formSection?.external).flatMap((item): EnquiryOption[] => {
      const slug = fieldSlug(item.slug);
      const title = localized(item.name, locale);
      if (!slug || title === null) return [];
      return [{ slug, title, body: localized(item.description, locale) ?? "" }];
    });
    const hasApiOptions = Boolean(formSection && hasField(formSection, "external"));
    const options = hasApiOptions ? apiOptions : publicSettings?.enquiryTypes ?? [];
    if (!options.length && !hasApiOptions) return fallbackFromSettings(intro, true, privacyBody);

    const rawDefault = fieldSlug(formSection?.defaultTypeSlug) ?? fieldSlug(form.defaultTypeSlug);
    const defaultType = options.find((option) => option.slug === rawDefault)?.slug ?? options[0]?.slug ?? "";
    const rawSteps = Array.isArray(introContent.stepLabels) ? introContent.stepLabels : null;
    const steps = rawSteps ? Array.from({ length: 3 }, (_, index) => localized(rawSteps[index], locale) ?? "") : [];
    const mail = setting(settings.publicEmail, locale);
    const phone = setting(settings.phone, locale);
    const validEmail = mail === "" ? "" : mail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)
      ? mail
      : publicSettings?.contactInfo.publicEmail ?? null;
    const cleanPhone = phone === "" ? "" : phone && phone.length <= 80 ? phone : publicSettings?.contactInfo.phone ?? null;

    return {
      intro,
      privacyBody,
      types: options,
      defaultType,
      steps,
      step1Question: text(form, "step1Question", locale),
      submitLabel: text(form, "sendButtonLabel", locale),
      fields: mapFields(form.fields, locale),
      settings: {
        headOffice: setting(settings.headOffice, locale) ?? setting(publicSettings?.contactInfo.headOffice, locale),
        businessHours: setting(settings.businessHours, locale) ?? setting(publicSettings?.contactInfo.businessHours, locale),
        phone: cleanPhone,
        publicEmail: validEmail,
        mapLink: mapUrl(settings.mapLink) ?? publicSettings?.contactInfo.mapLink ?? null,
      },
      sideNotes: {
        nextTitle: text(sideNotes, "whatHappensNextTitle", locale),
        nextBody: paragraph(sideNotes, "whatHappensNextText", locale),
        urgentTitle: text(sideNotes, "urgentSupportTitle", locale),
        urgentBody: paragraph(sideNotes, "urgentSupportText", locale),
      },
    };
  } catch (error) {
    console.warn("[api/contact-page] using local contact content:", (error as Error).message);
    return fallbackFromSettings();
  }
});
