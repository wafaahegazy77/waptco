import "server-only";
import { cache } from "react";
import type { ResourceCategory, ResourceEntry, ResourcesCopy, ResourcesData } from "@/types/resources";
import { getPublicApiClient, PUBLIC_API_BASE_URL, publicMediaField, safeHref } from "@/lib/api";
import { localizedPublicText } from "@/lib/api/normalize";
import ar from "@/mock-api/resources.ar.json";
import en from "@/mock-api/resources.en.json";

type ApiRecord = Record<string, unknown>;
type ApiSection = { key?: unknown; content?: unknown; external?: unknown };
type ApiEnvelope<T> = { data?: T };
type LegacyMockEntry = Omit<ResourceEntry, "fileAvailable" | "previewUrl" | "downloadUrl"> & { sampleAvailable?: boolean; url?: string | null };
type LegacyMockData = { categories: ResourceCategory[]; entries: LegacyMockEntry[] };

const mockData = { ar: ar as unknown as LegacyMockData, en: en as unknown as LegacyMockData };
const samplePlaceholders = new Set([
  "example", "description", "details", "introduction", "directory", "browse", "search", "guide",
  "discuss", "contact", "contact us", "مثال", "الوصف", "التفاصيل", "مقدمة", "الدليل", "تصفح", "بحث", "ناقش", "تواصل", "تواصل معنا",
]);

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function records(value: unknown): ApiRecord[] {
  if (Array.isArray(value)) return value.filter(isRecord);
  return isRecord(value) ? [value] : [];
}

function localized(value: unknown, locale: string): string | null {
  if (isRecord(value) && Object.prototype.hasOwnProperty.call(value, locale)) {
    const preferred = value[locale];
    if (preferred === null) return "";
    if (typeof preferred === "string") return localizedPublicText(preferred, locale, samplePlaceholders);
    return preferred === undefined ? "" : null;
  }
  return localizedPublicText(value, locale, samplePlaceholders);
}

function hasField(record: ApiRecord, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function text(record: ApiRecord, key: string, locale: string, authoritative = false): string | null {
  if (!hasField(record, key)) return authoritative ? "" : null;
  return localized(record[key], locale);
}

function paragraph(record: ApiRecord, key: string, locale: string, authoritative = false): string | null {
  return text(record, key, locale, authoritative);
}

function buttonLabel(button: ApiRecord, locale: string, authoritative: boolean): string | null {
  return text(button, "label", locale, authoritative);
}

function buttonHref(button: ApiRecord, parse: (value: unknown) => string | null, authoritative: boolean): string | null {
  if (!hasField(button, "link")) return authoritative ? "" : null;
  return parse(button.link) ?? "";
}

function media(record: ApiRecord, key: string, authoritative: boolean): string | null {
  if (!hasField(record, key)) return authoritative ? "" : null;
  return publicMediaField(record[key]);
}

function sectionByKey(sections: ApiSection[], key: string): ApiSection | undefined {
  return sections.find((section) => section.key === key);
}

function contentOf(section: ApiSection | undefined): ApiRecord {
  return isRecord(section?.content) ? section.content : {};
}

function slugOf(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const slug = value.trim().toLowerCase();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : null;
}

function resourceId(value: unknown, fallback: string): string {
  if (typeof value === "string" && /^[\w-]{1,128}$/.test(value)) return value;
  if (typeof value === "number" && Number.isSafeInteger(value)) return String(value);
  return fallback;
}

function orderOf(value: unknown, fallback: number): number {
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

function isPublished(value: unknown): boolean {
  return value !== false && value !== 0 && value !== "0";
}

function safeInternalUrl(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value === "string" && !value.trim()) return "";
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  return safe && safe.startsWith("/") && !safe.startsWith("//") ? safe : null;
}

function safeExternalUrl(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value === "string" && !value.trim()) return "";
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  return safe && /^https?:\/\//i.test(safe) ? safe : null;
}

function samePageAnchor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  if (!safe || safe.startsWith("//")) return null;
  if (/^#[\w-]+$/.test(safe)) return safe;
  try {
    const url = new URL(safe, "https://waptco.local");
    const pathMatches = /(?:^|\/)resources\/?$/.test(url.pathname);
    const protocolMatches = url.origin === "https://waptco.local" || url.protocol === "https:" || url.protocol === "http:";
    return protocolMatches && pathMatches && /^#[\w-]+$/.test(url.hash) ? url.hash : null;
  } catch {
    return null;
  }
}

function fileUrl(value: unknown, id: string, locale: string, action: "preview" | "download"): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const base = new URL(`${PUBLIC_API_BASE_URL}/`);
    const url = new URL(value.trim(), base);
    const expectedPath = `/api/v1/public/resources/${encodeURIComponent(id)}/files/${locale.toUpperCase()}/${action}`;
    if (url.origin !== base.origin || url.pathname.replace(/\/$/, "") !== expectedPath) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function fallbackData(locale: string): ResourcesData {
  const source = locale === "en" ? mockData.en : mockData.ar;
  return {
    categories: source.categories.map((category) => ({ ...category })),
    entries: source.entries.map((entry) => ({
      id: entry.id,
      title: entry.title,
      description: entry.description,
      category: entry.category,
      format: entry.format,
      pages: entry.pages,
      fileAvailable: Boolean(entry.url),
      previewUrl: null,
      downloadUrl: entry.url ?? null,
    })),
  };
}

function categoryRows(value: unknown, locale: string, fallback: ResourceCategory[]): { categories: ResourceCategory[]; apiIdToSlug: Map<string, string> } {
  if (!Array.isArray(value)) return { categories: fallback, apiIdToSlug: new Map() };
  const rows = records(value).filter((item) => isPublished(item.published));
  const apiIdToSlug = new Map<string, string>();
  const mapped = rows.flatMap((item, index) => {
    const title = text(item, "name", locale);
    const slug = slugOf(item.slug);
    if (!title || !slug) return [];
    if (typeof item.id === "string" || typeof item.id === "number") apiIdToSlug.set(String(item.id), slug);
    return [{ category: { id: slug, title }, order: orderOf(item.order, index + 1) }];
  }).sort((a, b) => a.order - b.order).map(({ category }) => category);
  return { categories: mapped, apiIdToSlug };
}

function mergeUniqueRecords(...sources: unknown[]): ApiRecord[] {
  const seen = new Set<string>();
  const merged: ApiRecord[] = [];
  for (const source of sources) {
    records(source).forEach((item, index) => {
      const key = resourceId(item.id, `source-${merged.length}-${index}`);
      if (seen.has(key)) return;
      seen.add(key);
      merged.push(item);
    });
  }
  return merged;
}

function mapResource(
  item: ApiRecord,
  index: number,
  locale: string,
  categories: ResourceCategory[],
  apiIdToSlug: Map<string, string>,
): { entry: ResourceEntry; categoryTitle: string | null } | null {
  const title = text(item, "title", locale);
  const description = text(item, "description", locale) ?? "";
  if (!title) return null;

  const id = resourceId(item.id, `resource-${index + 1}`);
  const category = isRecord(item.category) ? item.category : {};
  const slug = slugOf(category.slug)
    ?? (category.id == null ? null : apiIdToSlug.get(String(category.id)))
    ?? slugOf(category.id);
  const categoryName = text(category, "name", locale);
  const resolvedCategory = slug ?? "";
  const files = isRecord(item.files) ? item.files : {};
  let fileLocale = locale.toUpperCase();
  let localizedFiles = isRecord(files[fileLocale]) ? files[fileLocale] as ApiRecord : {};
  let publicPreviewUrl = fileUrl(localizedFiles.preview, id, fileLocale, "preview");
  let downloadUrl = fileUrl(localizedFiles.download, id, fileLocale, "download");
  if (locale === "ar" && !publicPreviewUrl && !downloadUrl) {
    fileLocale = "EN";
    localizedFiles = isRecord(files.EN) ? files.EN as ApiRecord : {};
    publicPreviewUrl = fileUrl(localizedFiles.preview, id, fileLocale, "preview");
    downloadUrl = fileUrl(localizedFiles.download, id, fileLocale, "download");
  }
  const previewUrl = publicPreviewUrl
    ? `/api/resources/${encodeURIComponent(id)}/preview?lang=${fileLocale}`
    : null;
  const rawFormat = typeof item.format === "string" ? item.format.trim() : "";
  const pagesValue = Number(item.pages);
  const pages = Number.isInteger(pagesValue) && pagesValue > 0 ? pagesValue : null;

  return {
    entry: {
      id,
      title,
      description,
      category: resolvedCategory,
      format: rawFormat,
      pages,
      fileAvailable: Boolean(previewUrl || downloadUrl),
      previewUrl,
      downloadUrl,
    },
    categoryTitle: categoryName,
  };
}

export const getResourcesData = cache(async (locale: string): Promise<ResourcesData> => {
  const fallback = fallbackData(locale);
  const api = getPublicApiClient();
  const [pageResult, libraryResult] = await Promise.allSettled([
    api.get<ApiEnvelope<{ sections?: unknown }>>("/api/v1/public/pages-home/resources", { headers: { Accept: "application/json" } }),
    api.get<ApiEnvelope<unknown>>("/api/v1/public/resources", { headers: { Accept: "application/json" } }),
  ]);

  if (pageResult.status === "rejected") console.warn("[api/resources-page] using bundled page copy:", (pageResult.reason as Error).message);
  if (libraryResult.status === "rejected") console.warn("[api/resources-library] using bundled resource data:", (libraryResult.reason as Error).message);

  const pagePayload = pageResult.status === "fulfilled" && isRecord(pageResult.value.data?.data)
    ? pageResult.value.data.data
    : {};
  const pageDataAvailable = pageResult.status === "fulfilled" && isRecord(pageResult.value.data?.data);
  const sections = records(pagePayload.sections) as ApiSection[];
  const libraryPayload = libraryResult.status === "fulfilled" && isRecord(libraryResult.value.data?.data)
    ? libraryResult.value.data.data
    : {};
  const libraryDataAvailable = libraryResult.status === "fulfilled" && isRecord(libraryResult.value.data?.data);

  const heroSection = sectionByKey(sections, "hero");
  const categoriesSection = sectionByKey(sections, "categories");
  const librarySection = sectionByKey(sections, "library");
  const ctaSection = sectionByKey(sections, "callToAction");
  const heroContent = contentOf(heroSection);
  const categoriesContent = contentOf(categoriesSection);
  const libraryContent = contentOf(librarySection);
  const ctaContent = contentOf(ctaSection);
  const ctaExternal = ctaSection?.external;
  const ctaSource = isRecord(ctaExternal) && isRecord(ctaExternal.content) ? ctaExternal.content : ctaContent;
  const primaryButton = isRecord(heroContent.button1) ? heroContent.button1 : {};
  const secondaryButton = isRecord(heroContent.button2) ? heroContent.button2 : {};
  const ctaButton = isRecord(ctaSource.button) ? ctaSource.button : {};
  const heroTagKey = hasField(heroContent, "eyebrow")
    ? "eyebrow"
    : hasField(heroContent, "tag")
      ? "tag"
      : "label";

  const categorySectionRows = categoriesSection?.external;
  const categorySource = Array.isArray(libraryPayload.categories) ? libraryPayload.categories : categorySectionRows;
  const mappedCategories = categoryRows(categorySource, locale, !pageDataAvailable && !libraryDataAvailable ? fallback.categories : []);
  const resourceSource = mergeUniqueRecords(
    libraryPayload.resources,
    libraryPayload.hero,
    librarySection?.external,
    heroSection?.external,
  );
  const resourceSourceAvailable = hasField(libraryPayload, "resources")
    || hasField(libraryPayload, "hero")
    || hasField(librarySection ?? {}, "external")
    || hasField(heroSection ?? {}, "external");
  const mappedResources = resourceSource
    .map((item, index) => mapResource(item, index, locale, mappedCategories.categories, mappedCategories.apiIdToSlug))
    .filter((item): item is { entry: ResourceEntry; categoryTitle: string | null } => item !== null)
    .sort((a, b) => orderOf(resourceSource.find((item) => String(item.id) === a.entry.id)?.order, 0) - orderOf(resourceSource.find((item) => String(item.id) === b.entry.id)?.order, 0));

  const copy: ResourcesCopy = {
    hero: {
      tag: text(heroContent, heroTagKey, locale, pageDataAvailable),
      title: text(heroContent, "heading", locale, pageDataAvailable),
      lead: paragraph(heroContent, "intro", locale, pageDataAvailable),
      primaryLabel: buttonLabel(primaryButton, locale, pageDataAvailable),
      primaryHref: buttonHref(primaryButton, samePageAnchor, pageDataAvailable),
      secondaryLabel: buttonLabel(secondaryButton, locale, pageDataAvailable),
      secondaryHref: buttonHref(secondaryButton, safeInternalUrl, pageDataAvailable),
    },
    categories: {
      title: text(categoriesContent, "heading", locale, pageDataAvailable),
      intro: hasField(categoriesContent, "note")
        ? paragraph(categoriesContent, "note", locale, pageDataAvailable)
        : paragraph(categoriesContent, "intro", locale, pageDataAvailable),
    },
    library: {
      title: text(libraryContent, "heading", locale, pageDataAvailable),
      intro: hasField(libraryContent, "note")
        ? paragraph(libraryContent, "note", locale, pageDataAvailable)
        : paragraph(libraryContent, "intro", locale, pageDataAvailable),
      searchPlaceholder: text(libraryContent, "searchPlaceholder", locale, pageDataAvailable),
    },
    cta: {
      title: text(ctaSource, "heading", locale, pageDataAvailable),
      body: paragraph(ctaSource, "text", locale, pageDataAvailable),
      button: buttonLabel(ctaButton, locale, pageDataAvailable),
      href: buttonHref(ctaButton, (value) => safeExternalUrl(value) ?? safeInternalUrl(value), pageDataAvailable),
      image: media(ctaSource, "backgroundImage", pageDataAvailable),
    },
  };

  if (!mappedResources.length && !resourceSourceAvailable) return { ...fallback, copy };

  const categories = [...mappedCategories.categories];
  mappedResources.forEach(({ entry, categoryTitle }) => {
    if (!entry.category) return;
    if (categories.some((category) => category.id === entry.category)) return;
    categories.push({ id: entry.category, title: categoryTitle ?? entry.category });
  });

  return {
    categories,
    entries: mappedResources.map(({ entry }) => entry),
    copy,
  };
});
