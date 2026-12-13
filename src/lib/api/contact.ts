import "server-only";
import { cache } from "react";
import type { ContactFieldCopy, ContactFieldKey, ContactPageData, EnquiryOption } from "@/types/contact";
import { getPublicApiClient, safeHref } from "@/lib/api";
import { getPublicSettings } from "@/lib/api/settings";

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
  const get = (candidate: unknown) => {
    if (typeof candidate !== "string") return null;
    const text = candidate.trim();
    const marker = text.toLocaleLowerCase().replace(/[؟?!.,،؛:]+$/g, "").trim();
    return text && !placeholders.has(marker) ? text : null;
  };
  if (typeof value === "string") return get(value);
  if (!isRecord(value)) return null;
  const primary = get(value[locale]);
  return primary ?? get(value[locale === "ar" ? "en" : "ar"]);
}

function text(record: ApiRecord, key: string, locale: string): string | null {
  return localized(record[key], locale);
}

function paragraph(record: ApiRecord, key: string, locale: string): string | null {
  const value = text(record, key, locale);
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
  if (typeof value === "string") return value.trim() || null;
  return localized(value, locale);
}

function mapUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  return safe && /^https?:\/\//i.test(safe) ? safe : null;
}

export const getContactPageData = cache(async (locale: string): Promise<ContactPageData | null> => {
  const publicSettings = await getPublicSettings(locale);
  const fallbackFromSettings = (): ContactPageData | null => publicSettings ? {
    types: publicSettings.enquiryTypes,
    defaultType: publicSettings.enquiryTypes[0]?.slug ?? "",
    steps: [],
    step1Question: null,
    submitLabel: null,
    fields: {},
    settings: {
      headOffice: setting(publicSettings.contactInfo.headOffice, locale),
      businessHours: setting(publicSettings.contactInfo.businessHours, locale),
      phone: publicSettings.contactInfo.phone,
      publicEmail: publicSettings.contactInfo.publicEmail,
      mapLink: publicSettings.contactInfo.mapLink,
    },
    sideNotes: { nextTitle: null, nextBody: null, urgentTitle: null, urgentBody: null },
  } : null;

  try {
    const response = await getPublicApiClient().get<ApiEnvelope<{ sections?: unknown }>>(
      "/api/v1/public/pages-home/contact",
      { headers: { Accept: "application/json" } },
    );
    const page = response.data?.data;
    const sections = records(page?.sections) as ApiSection[];
    if (!sections.length) return fallbackFromSettings();

    const section = (key: string) => sections.find((item) => item.key === key);
    const intro = contentOf(section("intro"));
    const formSection = section("enquiryForm");
    const form = contentOf(formSection);
    const sideNotes = contentOf(section("sideNotes"));
    const settingsRaw = section("sideNotes")?.external;
    const settings = isRecord(settingsRaw) ? settingsRaw : {};
    const apiOptions = records(formSection?.external).flatMap((item): EnquiryOption[] => {
      const slug = fieldSlug(item.slug);
      const title = localized(item.name, locale);
      if (!slug || !title) return [];
      return [{ slug, title, body: localized(item.description, locale) ?? "" }];
    });
    const options = apiOptions.length ? apiOptions : publicSettings?.enquiryTypes ?? [];
    if (!options.length) return fallbackFromSettings();

    const rawDefault = fieldSlug(formSection?.defaultTypeSlug) ?? fieldSlug(form.defaultTypeSlug);
    const defaultType = options.find((option) => option.slug === rawDefault)?.slug ?? options[0].slug;
    const rawSteps = Array.isArray(intro.stepLabels) ? intro.stepLabels : [];
    const steps = rawSteps.map((value) => localized(value, locale)).filter((value): value is string => Boolean(value));
    const mail = setting(settings.publicEmail, locale);
    const phone = setting(settings.phone, locale);
    const validEmail = mail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)
      ? mail
      : publicSettings?.contactInfo.publicEmail ?? null;
    const cleanPhone = phone && phone.length <= 80 ? phone : publicSettings?.contactInfo.phone ?? null;

    return {
      types: options,
      defaultType,
      steps: steps.length === 3 ? steps : [],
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
