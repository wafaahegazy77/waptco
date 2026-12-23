import "server-only";
import { cache } from "react";
import type {
  CompanyLogo,
  DirectoryEntry,
  PartnerNode,
  PartnersData,
  ProfileField,
  TechCategory,
  TechIcon,
} from "@/types/partners";
import { getPublicApiClient, publicMediaField, safeHref } from "@/lib/api";
import { localizedPublicText, normalizeEditorText } from "@/lib/api/normalize";
import ar from "@/mock-api/partners.ar.json";
import en from "@/mock-api/partners.en.json";

type ApiRecord = Record<string, unknown>;
type ApiSection = { key?: unknown; content?: unknown; external?: unknown };
type ApiEnvelope<T> = { data?: T };

const mockData = { ar: ar as unknown as PartnersData, en: en as unknown as PartnersData };
const samplePlaceholders = new Set([
  "example", "description", "details", "introduction", "directory", "our network", "evidence", "discuss", "contact", "contact us",
  "one", "two", "three", "four", "five", "six", "partner", "technology",
  "مثال", "الوصف", "التفاصيل", "مقدمة", "الدليل", "شبكتنا", "الأدلة", "ناقش", "تواصل", "تواصل معنا",
  "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "شريك", "تقنية",
]);
const arabicLetters = ["أ", "ب", "ج", "د", "ه", "و"];
const legalNameParts = new Set(["the", "company", "co", "ltd", "limited", "factory", "contracting", "inc", "llc", "group"]);

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function records(value: unknown): ApiRecord[] {
  if (Array.isArray(value)) return value.filter(isRecord);
  return isRecord(value) ? [value] : [];
}

function usableText(value: string): string | null {
  const text = normalizeEditorText(value);
  const marker = text.toLocaleLowerCase().replace(/[؟?!.,،؛:]+$/g, "").trim();
  return !text ? "" : !samplePlaceholders.has(marker) ? text : null;
}

function localized(value: unknown, locale: string): string | null {
  return localizedPublicText(value, locale, samplePlaceholders);
}

function text(record: ApiRecord, key: string, locale: string): string | null {
  return localized(record[key], locale);
}

function sectionByKey(sections: ApiSection[], key: string): ApiSection | undefined {
  return sections.find((section) => section.key === key);
}

function contentOf(section: ApiSection | undefined): ApiRecord {
  return isRecord(section?.content) ? section.content : {};
}

function idOf(value: unknown, fallback: string): string {
  if (typeof value === "string" && /^[\w-]{1,128}$/.test(value)) return value;
  if (typeof value === "number" && Number.isSafeInteger(value)) return String(value);
  return fallback;
}

function media(value: unknown): string | null {
  return publicMediaField(value);
}

function logoFor(value: unknown, matched: DirectoryEntry | undefined): CompanyLogo {
  const src = media(value);
  if (src) return { src, width: matched?.logo?.width ?? 400, height: matched?.logo?.height ?? 307 };
  if (src === "") return null;
  return matched?.logo ?? null;
}

function safeExternalUrl(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value === "string" && !value.trim()) return "";
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  return safe && /^https?:\/\//i.test(safe) ? safe : null;
}

function safeInternalUrl(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value === "string" && !value.trim()) return "";
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  return safe && safe.startsWith("/") && !safe.startsWith("//") ? safe : null;
}

function samePageAnchor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  if (!safe || safe.startsWith("//")) return null;
  if (/^#[\w-]+$/.test(safe)) return safe;
  try {
    const url = new URL(safe, "https://waptco.local");
    const pathMatches = /(?:^|\/)partners\/?$/.test(url.pathname);
    const protocolMatches = url.origin === "https://waptco.local" || url.protocol === "https:" || url.protocol === "http:";
    return protocolMatches && pathMatches && /^#[\w-]+$/.test(url.hash) ? url.hash : null;
  } catch {
    return null;
  }
}

function normalizedName(value: string): string {
  return value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}

function matchingFallback(name: string, id: string, fallback: DirectoryEntry[]): DirectoryEntry | undefined {
  const normalized = normalizedName(name);
  return fallback.find((entry) => entry.id === id)
    ?? fallback.find((entry) => {
      const mark = normalizedName(entry.mark);
      return mark.length > 2 && normalized.includes(mark);
    });
}

function shortMark(name: string): string {
  const acronym = name.match(/\(([A-Z0-9]{2,8})\)/)?.[1];
  if (acronym) return acronym;
  const words = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const usefulWords = words.filter((word) => !legalNameParts.has(word.toLocaleLowerCase()));
  if (usefulWords.length === 1) return usefulWords[0].slice(0, 5).toLocaleUpperCase();
  return usefulWords.slice(0, 2).map((word) => word[0]).join("").toLocaleUpperCase() || name.slice(0, 4).toLocaleUpperCase();
}

function directoryEntry(item: ApiRecord, index: number, locale: string, fallback: DirectoryEntry[]): DirectoryEntry | null {
  const name = text(item, "name", locale);
  if (!name) return null;

  const id = idOf(item.id, `partner-${index + 1}`);
  const base = matchingFallback(name, id, fallback);
  const sector = text(item, "sector", locale) ?? text(item, "category", locale) ?? base?.category ?? (locale === "ar" ? "غير محدد" : "Not specified");
  const detailsTemplate = base?.details ?? fallback[0]?.details ?? [];
  const relationship = text(item, "relationship", locale) ?? text(item, "relationshipType", locale);
  const group = text(item, "group", locale);
  const basedIn = text(item, "basedIn", locale);
  const order = item.order == null ? String(index + 1) : String(item.order);
  const externalLink = safeExternalUrl(item.externalLink);
  const sourceNote = text(item, "sourceNote", locale);

  return {
    id,
    number: order.padStart(2, "0"),
    name,
    mark: base?.mark ?? shortMark(name),
    logo: logoFor(item.logo, base),
    category: sector,
    description: text(item, "description", locale) ?? base?.description ?? null,
    href: externalLink ?? base?.href ?? null,
    linkLabel: text(item, "linkLabel", locale),
    sourceNote,
    details: [
      { label: detailsTemplate[0]?.label ?? "Sector", value: sector || null },
      { label: detailsTemplate[1]?.label ?? "Relationship", value: relationship ?? base?.details[1]?.value ?? null },
      { label: detailsTemplate[2]?.label ?? "Group", value: group ?? base?.details[2]?.value ?? null },
      { label: detailsTemplate[3]?.label ?? "Based in", value: basedIn ?? base?.details[3]?.value ?? null },
    ],
  };
}

function partnerNeedsDetails(item: ApiRecord, locale: string): boolean {
  return !text(item, "sector", locale)
    || !text(item, "description", locale)
    || (!text(item, "relationship", locale) && !text(item, "relationshipType", locale));
}

async function publishedProfile(api: ReturnType<typeof getPublicApiClient>, id: string): Promise<ApiRecord | null> {
  try {
    const response = await api.get<ApiEnvelope<unknown>>(
      `/api/v1/public/partners-technologies/partners/${encodeURIComponent(id)}`,
      { headers: { Accept: "application/json" } },
    );
    return isRecord(response.data?.data) ? response.data.data : null;
  } catch (error) {
    console.warn("[api/partners-profile] keeping directory data:", (error as Error).message);
    return null;
  }
}

async function enrichIncompletePartners(api: ReturnType<typeof getPublicApiClient>, items: ApiRecord[], locale: string): Promise<ApiRecord[]> {
  const pending = items.flatMap((item, index) => {
    const id = idOf(item.id, "");
    return id && partnerNeedsDetails(item, locale) ? [{ item, id, index }] : [];
  }).slice(0, 12);

  const profiles = await Promise.all(pending.map(({ id }) => publishedProfile(api, id)));
  const updates = new Map<number, ApiRecord>();
  pending.forEach(({ item, index }, profileIndex) => {
    const profile = profiles[profileIndex];
    if (!profile) return;
    const usefulFields = Object.fromEntries(Object.entries(profile).filter(([, value]) => {
      if (value == null) return false;
      if (typeof value === "string") return Boolean(value.trim());
      if (isRecord(value) && ("en" in value || "ar" in value)) return Boolean(localized(value, locale));
      return true;
    }));
    updates.set(index, { ...item, ...usefulFields });
  });

  return items.map((item, index) => updates.get(index) ?? item);
}

function categoryIcon(name: string, fallback: TechIcon | undefined): TechIcon {
  const value = name.toLocaleLowerCase();
  if (/membrane|reverse osmosis|ultrafiltration|غشاء|ترشيح/.test(value)) return "membrane";
  if (/chemical|chemistry|كيماوي|كيميائ/.test(value)) return "dots";
  if (/biological|biology|بيولوجي|حيوي/.test(value)) return "target";
  if (/monitor|control|scada|مراقب|تحكم/.test(value)) return "wave";
  return fallback ?? "dots";
}

function categoriesFromApi(value: unknown, locale: string, fallback: TechCategory[]): TechCategory[] {
  if (!Array.isArray(value)) return fallback;
  const usedIds = new Set<string>();
  const mapped = records(value).flatMap((item, index) => {
    const title = text(item, "name", locale);
    const body = text(item, "description", locale);
    if (!title || !body) return [];
    const preferredId = idOf(item.id, fallback[index]?.id ?? `category-${index + 1}`);
    const id = usedIds.has(preferredId) ? `${preferredId}-${index + 1}` : preferredId;
    usedIds.add(id);
    return [{ id, icon: categoryIcon(title, fallback[index]?.icon), title, body }];
  });
  return mapped;
}

function profileFields(value: unknown, locale: string, fallback: ProfileField[]): ProfileField[] {
  if (!Array.isArray(value)) return fallback;
  const mapped = records(value).flatMap((item, index) => {
    const title = text(item, "title", locale);
    const body = text(item, "description", locale) ?? text(item, "body", locale);
    if (!title || !body) return [];
    return [{
      id: fallback[index]?.id ?? `profile-field-${index + 1}`,
      letter: fallback[index]?.letter ?? (locale === "ar" ? arabicLetters[index] ?? String(index + 1) : String.fromCharCode(65 + index)),
      title,
      body,
    }];
  });
  return mapped;
}

function heroNodesFromRecords(value: unknown, locale: string, fallback: DirectoryEntry[]): PartnerNode[] {
  return records(value).flatMap((item, index) => {
    const name = text(item, "name", locale);
    const label = text(item, "sector", locale);
    if (!name || !label) return [];
    const id = idOf(item.id, `partner-${index + 1}`);
    const base = matchingFallback(name, id, fallback);
    return [{ id, label, mark: base?.mark ?? shortMark(name), logo: logoFor(item.logo, base) }];
  }).slice(0, 4);
}

function heroNodesFromLabels(value: unknown): PartnerNode[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw, index) => {
    const label = typeof raw === "string" ? usableText(raw) : null;
    if (!label) return [];
    const match = label.match(/^(.+?)\s*\((.+)\)$/);
    const sector = usableText(match?.[1] ?? label);
    const name = usableText(match?.[2] ?? "");
    if (!sector || !name || samplePlaceholders.has(name.toLocaleLowerCase())) return [];
    return [{ id: `partner-${index + 1}`, label: sector, mark: shortMark(name), logo: null }];
  }).slice(0, 4);
}

function fallbackData(locale: string): PartnersData {
  const source = locale === "en" ? mockData.en : mockData.ar;
  return {
    nodes: source.nodes.map((node) => ({ ...node, logo: node.logo ? { ...node.logo } : null })),
    directory: source.directory.map((entry) => ({ ...entry, details: entry.details.map((detail) => ({ ...detail })) })),
    categories: source.categories.map((category) => ({ ...category })),
    profileFields: source.profileFields.map((field) => ({ ...field })),
  };
}

export const getPartnersData = cache(async (locale: string): Promise<PartnersData> => {
  const fallback = fallbackData(locale);
  const api = getPublicApiClient();
  const [pageResult, partnersResult] = await Promise.allSettled([
    api.get<ApiEnvelope<{ sections?: unknown }>>("/api/v1/public/pages-home/partners", { headers: { Accept: "application/json" } }),
    api.get<ApiEnvelope<unknown>>(`/api/v1/public/partners-technologies?lang=${encodeURIComponent(locale)}`, { headers: { Accept: "application/json" } }),
  ]);

  if (pageResult.status === "rejected") console.warn("[api/partners-page] using bundled page copy:", (pageResult.reason as Error).message);
  if (partnersResult.status === "rejected") console.warn("[api/partners-directory] using bundled partner data:", (partnersResult.reason as Error).message);

  const pagePayload = pageResult.status === "fulfilled" && isRecord(pageResult.value.data?.data)
    ? pageResult.value.data.data
    : {};
  const sections = records(pagePayload.sections) as ApiSection[];
  const partnersPayload = partnersResult.status === "fulfilled" && isRecord(partnersResult.value.data?.data)
    ? partnersResult.value.data.data
    : {};
  const heroSection = sectionByKey(sections, "hero");
  const directorySection = sectionByKey(sections, "directory");
  const categorySection = sectionByKey(sections, "categories");
  const profileSection = sectionByKey(sections, "approvedProfile");
  const heroContent = contentOf(heroSection);
  const relationships = contentOf(sectionByKey(sections, "relationships"));
  const directoryContent = contentOf(directorySection);
  const categoryContent = contentOf(categorySection);
  const profileContent = contentOf(profileSection);
  const ctaSection = sectionByKey(sections, "callToAction");
  const ctaContent = contentOf(ctaSection);
  const ctaExternal = ctaSection?.external;
  const ctaSource = isRecord(ctaExternal) && isRecord(ctaExternal.content) ? ctaExternal.content : ctaContent;
  const heroExternal = heroSection?.external;
  const heroPartnerRows = isRecord(heroExternal) ? records(heroExternal.partners) : [];
  const hasHeroPartnerSource = isRecord(heroExternal) && Array.isArray(heroExternal.partners);
  const directoryExternal = directorySection?.external;

  const listedPartners = records(partnersPayload.partners);
  const pageDirectoryPartners = records(directoryExternal);
  const directorySource = Array.isArray(partnersPayload.partners) || isRecord(partnersPayload.partners)
    ? listedPartners
    : Array.isArray(directoryExternal) || isRecord(directoryExternal)
      ? pageDirectoryPartners
      : hasHeroPartnerSource
        ? heroPartnerRows
        : null;
  const validCandidates = (directorySource ?? []).filter((item) => Boolean(text(item, "name", locale)));
  const detailedCandidates = await enrichIncompletePartners(api, validCandidates, locale);
  const mappedDirectory = detailedCandidates
    .map((item, index) => directoryEntry(item, index, locale, fallback.directory))
    .filter((item): item is DirectoryEntry => item !== null)
    .sort((left, right) => Number(left.number) - Number(right.number));
  const directory = directorySource === null ? fallback.directory : mappedDirectory;

  const heroNodes = heroNodesFromRecords(validCandidates, locale, fallback.directory);
  const responseHeroNodes = heroNodes.length
    ? heroNodes
    : Array.isArray(partnersPayload.hero)
      ? heroNodesFromLabels(partnersPayload.hero)
      : [];
  const nodes = responseHeroNodes.length ? responseHeroNodes : mappedDirectory.length
    ? mappedDirectory.slice(0, 4).map((entry) => ({ id: entry.id, label: entry.category, mark: entry.mark, logo: entry.logo }))
    : directorySource !== null || Array.isArray(partnersPayload.hero) || hasHeroPartnerSource
      ? []
      : fallback.nodes;

  // Categories belong to the Pages & Home → Partners section. Prefer that
  // authoritative ordered list and use the standalone endpoint only as fallback.
  const categoryRows = Array.isArray(categorySection?.external)
    ? categorySection.external
    : partnersPayload.categories;
  const heroLink = isRecord(relationships.link) ? relationships.link : {};
  const ctaButton = isRecord(ctaSource.button) ? ctaSource.button : {};

  return {
    nodes,
    directory,
    categories: categoriesFromApi(categoryRows, locale, fallback.categories),
    profileFields: profileFields(profileContent.items, locale, fallback.profileFields),
    copy: {
      hero: {
        tag: text(heroContent, "eyebrow", locale),
        title: text(heroContent, "heading", locale),
        lead: text(heroContent, "intro", locale),
      },
      relationships: {
        kicker: text(relationships, "label", locale),
        title: text(relationships, "heading", locale),
        body: text(relationships, "text", locale),
        cta: localized(heroLink.label, locale),
        href: samePageAnchor(heroLink.link),
        chip: text(relationships, "imageCaption", locale),
      },
      directory: {
        title: text(directoryContent, "heading", locale),
        intro: text(directoryContent, "intro", locale),
      },
      categories: {
        tag: text(categoryContent, "label", locale),
        title: text(categoryContent, "heading", locale),
        intro: text(categoryContent, "intro", locale),
      },
      profile: {
        tag: text(profileContent, "label", locale),
        title: text(profileContent, "heading", locale),
        body: text(profileContent, "intro", locale),
      },
      cta: {
        title: text(ctaSource, "heading", locale),
        body: text(ctaSource, "text", locale),
        button: localized(ctaButton.label, locale),
        href: safeExternalUrl(ctaButton.link) ?? safeInternalUrl(ctaButton.link),
        image: media(ctaSource.backgroundImage),
      },
    },
  };
});
