import "server-only";
import { cache } from "react";
import type { Application, CapabilityRow, Factor, HeroCard, IndustriesData, IndustryCmsIcon, Question } from "@/types/industries";
import { getPublicApiClient, publicMediaField, safeHref } from "@/lib/api";
import { localizedPublicText } from "@/lib/api/normalize";
import ar from "@/mock-api/industries.ar.json";
import en from "@/mock-api/industries.en.json";

type ApiRecord = Record<string, unknown>;
type ApiSection = { key?: unknown; content?: unknown; external?: unknown };
type ApiEnvelope<T> = { data?: T };

const mockData = { ar: ar as unknown as IndustriesData, en: en as unknown as IndustriesData };
const samplePlaceholders = new Set([
  "example", "description", "details", "one", "two", "three", "four", "how",
  "مثال", "الوصف", "التفاصيل", "الأول", "الثاني", "الثالث", "الرابع", "كيف",
]);

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function records(value: unknown): ApiRecord[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function localized(value: unknown, locale: string): string | null {
  return localizedPublicText(value, locale, samplePlaceholders);
}

function text(record: ApiRecord, key: string, locale: string): string | null {
  return localized(record[key], locale);
}

function contentOf(section: ApiSection | undefined): ApiRecord {
  return isRecord(section?.content) ? section.content : {};
}

function sectionByKey(sections: ApiSection[], key: string): ApiSection | undefined {
  return sections.find((section) => section.key === key);
}

function media(value: unknown): string | null {
  return publicMediaField(value);
}

function applicationChip(item: ApiRecord, locale: string, fallback: string): string {
  const tag = text(item, "tag", locale);
  const subtitle = text(item, "tagSubtitle", locale);
  if (tag?.trim()) return tag;
  if (subtitle?.trim()) return subtitle;
  if (tag === "" || subtitle === "") return "";
  return fallback;
}

function industryIcon(value: unknown): IndustryCmsIcon | null | undefined {
  if (typeof value !== "string") return value === undefined ? undefined : null;
  const normalized = value.trim().toLocaleLowerCase();
  if (!normalized) return null;
  if (normalized === "no icon") return null;
  const icons: Record<string, IndustryCmsIcon> = {
    target: "Target",
    loop: "Loop",
    check: "Check",
    clock: "Clock",
    shield: "Shield",
    drop: "Drop",
    gauge: "Gauge",
    leaf: "Leaf",
  };
  return icons[normalized] ?? null;
}

function applicationBadge(item: ApiRecord, locale: string, fallback?: Application["badge"]): Application["badge"] {
  const title = text(item, "tag", locale);
  const body = text(item, "tagSubtitle", locale);
  const hasIcon = Object.prototype.hasOwnProperty.call(item, "tagIcon");
  if (title === null && body === null) return hasIcon ? undefined : fallback;
  if (!title?.trim() && !body?.trim()) return undefined;
  return {
    title: title?.trim() ? title : "",
    body: body?.trim() ? body : "",
    ...(hasIcon ? { icon: industryIcon(item.tagIcon) } : {}),
  };
}

function highlightText(item: ApiRecord, field: "value" | "label", locale: string): string | null {
  const keys = field === "value"
    ? ["value", "metricValue", "metric_value"]
    : ["label", "metricLabel", "metric_label"];
  let explicitlyEmpty = false;
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(item, key)) continue;
    const value = localized(item[key], locale);
    if (value?.trim()) return value;
    if (value === "") explicitlyEmpty = true;
  }
  return explicitlyEmpty ? "" : null;
}

function highlightStats(value: unknown, locale: string): NonNullable<Application["stats"]> {
  return records(value).flatMap((item) => {
    const metric = highlightText(item, "value", locale);
    const label = highlightText(item, "label", locale);
    if (!metric || !label) return [];
    const hasIcon = Object.prototype.hasOwnProperty.call(item, "icon");
    return [{ value: metric, label, ...(hasIcon ? { icon: industryIcon(item.icon) } : {}) }];
  });
}

function idOf(value: unknown): string | null {
  return typeof value === "string" && /^[\w-]+$/.test(value) ? value : null;
}

function industryAnchor(value: unknown, fallback: string): string {
  if (typeof value !== "string" || value.trim().startsWith("//")) return fallback;
  const candidate = value.trim();
  const hash = candidate.includes("#") ? candidate.slice(candidate.indexOf("#") + 1) : candidate.replace(/^#/, "");
  return /^[\w-]+$/.test(hash) ? `#${hash}` : fallback;
}

function pageAnchor(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value === "string" && !value.trim()) return "";
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  if (!safe || safe.startsWith("//")) return null;
  if (/^#[\w-]+$/.test(safe)) return safe;
  try {
    const url = new URL(safe, "https://waptco.local");
    const isSafeOrigin = url.origin === "https://waptco.local" || url.protocol === "https:" || url.protocol === "http:";
    return isSafeOrigin && /(?:^|\/)industries\/?$/.test(url.pathname) && /^#[\w-]+$/.test(url.hash)
      ? url.hash
      : null;
  } catch {
    return null;
  }
}

function internalOrExternalHref(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  return safe && !safe.startsWith("//") ? safe : null;
}

function heroCards(
  fallback: HeroCard[],
  heroExternalValue: unknown,
  industryRows: ApiRecord[],
  locale: string,
  industrySourceAvailable: boolean,
): HeroCard[] {
  const explicitHeroRows = Array.isArray(heroExternalValue);
  const heroExternal = records(heroExternalValue);
  const cards = explicitHeroRows
    ? heroExternal.map((item, index) => fallback.find((card) => card.id === item.key) ?? fallback[index]).filter((card): card is HeroCard => Boolean(card))
    : industrySourceAvailable
      ? fallback.filter((card) => industryRows.some((item) => item.key === card.id))
      : fallback;
  return cards.map((card) => {
    const heroRecord = heroExternal.find((item) => item.key === card.id) ?? {};
    const industry = industryRows.find((item) => item.key === card.id) ?? {};
    return {
      ...card,
      title: localized(heroRecord.name, locale)
        ?? localized(industry.shortName, locale)
        ?? localized(industry.name, locale)
        ?? card.title,
      href: industryAnchor(heroRecord.anchor ?? industry.anchor ?? industry.buttonLink, card.href),
      image: {
        ...card.image,
        src: media(heroRecord.image) ?? media(industry.image) ?? card.image.src,
      },
    };
  });
}

function factorRows(value: unknown, locale: string, fallback: Factor[]): Factor[] {
  if (!Array.isArray(value)) return fallback;
  const items = records(value);
  const mapped = items.flatMap((item, index) => {
    const title = localized(item.title, locale);
    const body = localized(item.description, locale);
    if (!title || !body) return [];
    return [{ id: fallback[index]?.id ?? `factor-${index + 1}`, strong: title, light: "", body }];
  });
  return mapped;
}

function applicationRows(value: ApiRecord[], locale: string, fallback: Application[], sourceAvailable: boolean): Application[] {
  if (!sourceAvailable) return fallback;
  return fallback.flatMap((base) => {
    const item = value.find((candidate) => candidate.key === base.id);
    if (!item) return [];

    const heading = text(item, "sectionHeading", locale) ?? text(item, "name", locale);
    const body = text(item, "fullDescription", locale) ?? text(item, "shortDescription", locale);
    const highlightsProvided = Array.isArray(item.highlights);
    const highlights = records(item.highlights);
    const firstHighlight = highlights[0];
    const highlightValue = firstHighlight ? highlightText(firstHighlight, "value", locale) : null;
    const highlightLabel = firstHighlight ? highlightText(firstHighlight, "label", locale) : null;
    const highlight = highlightsProvided
      ? highlightValue || highlightLabel
        ? {
            strong: highlightValue || highlightLabel || "",
            rest: highlightValue ? highlightLabel || "" : "",
            ...(firstHighlight && Object.prototype.hasOwnProperty.call(firstHighlight, "icon")
              ? { icon: industryIcon(firstHighlight.icon) }
              : {}),
          }
        : undefined
      : base.highlight;
    const stats = highlightsProvided
      ? highlightStats(highlights.slice(1), locale)
      : Array.isArray(base.stats)
        ? base.stats
      : undefined;

    if (!heading || !body) return [{
      ...base,
      strong: heading ?? "",
      light: "",
      body: body ?? "",
      chip: applicationChip(item, locale, ""),
      badge: applicationBadge(item, locale, base.badge),
      highlight,
      stats,
      links: Array.isArray(item.bullets) ? [] : base.links,
      image: { ...base.image, src: media(item.image) ?? base.image.src },
    }];

    const bullets = records(item.bullets).flatMap((bullet, index) => {
      const label = localized(bullet, locale);
      return label ? [{ id: base.links[index]?.id ?? `${base.id}-link-${index + 1}`, label }] : [];
    });
    const anchor = idOf(item.anchor);
    const normalizedAnchor = typeof item.anchor === "string" ? item.anchor.replace(/^#/, "") : null;

    return [{
      ...base,
      id: anchor ?? (normalizedAnchor && /^[\w-]+$/.test(normalizedAnchor) ? normalizedAnchor : base.id),
      index: `${String(item.number ?? base.index.slice(0, 2)).padStart(2, "0")} — ${text(item, "shortName", locale) ?? text(item, "name", locale) ?? base.id}`,
      strong: heading,
      light: "",
      body,
      chip: applicationChip(item, locale, base.chip),
      badge: applicationBadge(item, locale, base.badge),
      highlight,
      stats,
      links: Array.isArray(item.bullets) ? bullets : base.links,
      image: { ...base.image, src: media(item.image) ?? base.image.src },
    }];
  });
}

function questionRows(value: unknown, locale: string, fallback: Question[]): Question[] {
  if (!Array.isArray(value)) return fallback;
  const items = records(value);
  const mapped = items.flatMap((item, index) => {
    const kicker = localized(item.title, locale);
    const question = localized(item.question, locale);
    if (!kicker || !question) return [];
    return [{ id: fallback[index]?.id ?? `question-${index + 1}`, kicker, number: String(item.number ?? index + 1).padStart(2, "0"), question }];
  });
  return mapped;
}

function capabilityRows(value: unknown, locale: string, fallback: CapabilityRow[]): CapabilityRow[] {
  if (!Array.isArray(value)) return fallback;
  const items = records(value);
  const mapped = items.flatMap((item, index) => {
    const title = localized(item.title, locale);
    const body = localized(item.description, locale);
    if (!title || !body) return [];
    return [{
      id: fallback[index]?.id ?? `capability-${index + 1}`,
      number: String(item.number ?? index + 1).padStart(2, "0"),
      title,
      body,
      tag: localized(item.badge, locale) ?? fallback[index]?.tag ?? "",
    }];
  });
  return mapped;
}

function fallbackData(locale: string): IndustriesData {
  const source = locale === "en" ? mockData.en : mockData.ar;
  return { ...source, applications: source.applications.map((application) => ({ ...application })) };
}

export const getIndustriesData = cache(async (locale: string): Promise<IndustriesData> => {
  const fallback = fallbackData(locale);
  const api = getPublicApiClient();
  const [pageResult, listResult] = await Promise.allSettled([
    api.get<ApiEnvelope<{ sections?: unknown }>>("/api/v1/public/pages-home/industries", { headers: { Accept: "application/json" } }),
    api.get<ApiEnvelope<unknown>>("/api/v1/public/industries", { headers: { Accept: "application/json" } }),
  ]);

  if (pageResult.status === "rejected") console.warn("[api/industries-page] using bundled fallbacks:", (pageResult.reason as Error).message);
  if (listResult.status === "rejected") console.warn("[api/industries-list] using bundled fallbacks:", (listResult.reason as Error).message);

  const pagePayload = pageResult.status === "fulfilled" && isRecord(pageResult.value.data?.data)
    ? pageResult.value.data.data
    : {};
  const sections = records(pagePayload.sections) as ApiSection[];
  const listPayload = listResult.status === "fulfilled" ? listResult.value.data?.data : null;
  const listSource = Array.isArray(listPayload)
    ? listPayload
    : isRecord(listPayload) && Array.isArray(listPayload.industries)
      ? listPayload.industries
      : undefined;
  const sectionIndustrySource = sectionByKey(sections, "industrySections")?.external;
  const sectionIndustryRows = records(sectionIndustrySource);
  const standaloneIndustryRows = records(listSource);
  // The page payload is the documented source for the Industries CMS section and
  // includes fields such as tagIcon/highlights. Use the standalone list only as fallback.
  const industries = sectionIndustryRows.length ? sectionIndustryRows : standaloneIndustryRows;
  const hasIndustrySource = Array.isArray(sectionIndustrySource) || Array.isArray(listSource);
  const section = (key: string) => sectionByKey(sections, key);
  const content = (key: string) => contentOf(section(key));

  const hero = content("hero");
  const requirements = content("requirementsOverview");
  const discovery = content("discovery");
  const capabilities = content("capabilities");
  const cta = content("callToAction");
  const ctaExternal = section("callToAction")?.external;
  const ctaSource = isRecord(ctaExternal) && isRecord(ctaExternal.content) ? ctaExternal.content : cta;
  const heroLink = isRecord(hero.link) ? hero.link : {};
  const ctaButton = isRecord(ctaSource.button) ? ctaSource.button : {};
  const heroExternal = section("hero")?.external;

  return {
    ...fallback,
    heroCards: heroCards(fallback.heroCards, heroExternal, industries, locale, hasIndustrySource),
    factors: factorRows(requirements.items, locale, fallback.factors),
    applications: applicationRows(industries, locale, fallback.applications, hasIndustrySource),
    questions: questionRows(discovery.cards, locale, fallback.questions),
    capabilities: capabilityRows(capabilities.cards, locale, fallback.capabilities),
    copy: {
      hero: {
        tag: text(hero, "eyebrow", locale),
        title: text(hero, "heading", locale),
        cta: localized(heroLink.label, locale),
        href: pageAnchor(heroLink.link),
      },
      factors: { heading: text(requirements, "heading", locale) },
      discovery: {
        tag: text(discovery, "label", locale),
        title: text(discovery, "heading", locale),
        body: text(discovery, "intro", locale),
        action: text(discovery, "actionLabel", locale),
      },
      capabilities: {
        tag: text(capabilities, "label", locale),
        title: text(capabilities, "heading", locale),
        intro: text(capabilities, "subtext", locale),
        more: text(capabilities, "linkLabel", locale),
      },
      cta: {
        title: text(ctaSource, "heading", locale),
        body: text(ctaSource, "text", locale),
        button: localized(ctaButton.label, locale),
        href: internalOrExternalHref(ctaButton.link),
        image: media(ctaSource.backgroundImage),
      },
    },
  };
});
