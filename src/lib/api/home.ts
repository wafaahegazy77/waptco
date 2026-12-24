import "server-only";
import { cache } from "react";
import type { HomeData, ImageAsset } from "@/types/home";
import { getPublicApiClient, publicMediaField, safeHref } from "@/lib/api";
import { localizedPublicText, normalizeEditorMarkup } from "@/lib/api/normalize";
import homeAr from "@/mock-api/home.ar.json";
import homeEn from "@/mock-api/home.en.json";

const mocks: Record<string, HomeData> = { ar: homeAr as HomeData, en: homeEn as HomeData };

type ApiRecord = Record<string, unknown>;
type Section = { key?: unknown; content?: unknown; external?: unknown };

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function records(value: unknown): ApiRecord[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function localized(value: unknown, locale: string): string | null {
  return localizedPublicText(value, locale);
}

function text(value: unknown, locale: string): string {
  return localized(value, locale) ?? "";
}

/** Maps the CMS sections of GET /api/v1/public/pages-home/home to HomeData. */
function toHomeData(sections: Section[], locale: string, mock: HomeData): HomeData {
  const section = (key: string) => sections.find((candidate) => candidate.key === key);
  const content = (key: string): ApiRecord => {
    const value = section(key)?.content;
    return isRecord(value) ? value : {};
  };
  const t = (value: unknown) => text(value, locale);
  // The API response owns this field. Blank or omitted media stays blank; the
  // fallback asset supplies only dimensions and other presentation metadata.
  const image = (src: unknown, fallback: ImageAsset, alt: string): ImageAsset => {
    const resolved = publicMediaField(src) ?? "";
    return { ...fallback, src: resolved || null, srcMobile: undefined, alt };
  };
  const at = <T>(list: T[], i: number) => list[i % list.length];

  const intro = content("introBanner");
  const about = content("aboutWaptco");
  const areas = records(section("coreAreas")?.external);
  const deliver = content("howWeDeliver");
  const industries = records(section("industries")?.external);
  const docs = content("documentation");
  const eco = content("ecosystem");
  const ecoBlocks = records(eco.blocks);
  const ecosystemCard = (index: number, id: string) => {
    const block = ecoBlocks[index];
    return block ? { id, eyebrow: t(block.label), title: t(block.title), body: t(block.description) } : null;
  };
  const rotatingKeywords = records(intro.rotatingKeywords);
  const steps = records(about.steps);
  const stats = records(deliver.stats);
  const pillars = records(deliver.pillars);
  const docCards = records(docs.cards);
  const industryCards = industries.map((item, index) => {
    const id = typeof item.key === "string" && item.key.trim() ? item.key : `industry-${index + 1}`;
    const name = t(item.name);
    const body = localized(item.shortDescription, locale) ?? "";
    const href = safeHref(typeof item.buttonLink === "string" ? item.buttonLink : null);
    const fallbackImage = at(mock.industries, index);
    return {
      id,
      label: name,
      title: name,
      body,
      image: image(Object.prototype.hasOwnProperty.call(item, "image") ? item.image : "", fallbackImage.image, name),
      cta: { label: t(item.linkLabel), href: href && !href.startsWith("//") ? href : null },
    };
  });
  const defaultIndustryId = industryCards.some((item) => item.id === mock.defaultIndustryId)
    ? mock.defaultIndustryId
    : industryCards[0]?.id ?? "";

  return {
    marquee: rotatingKeywords.map((keyword, i) => ({ id: `kw-${i}`, label: t(keyword), emphasis: at(mock.marquee, i)?.emphasis ?? false })),
    approach: steps.map((step, i) => ({ id: `step-${i}`, numeral: ["i", "ii", "iii"][i] ?? String(i + 1), title: t(step.title), body: t(step.description) })),
    capabilities: areas.map((a, i) => {
      const id = typeof a.key === "string" && a.key.trim() ? a.key : `area-${i + 1}`;
      return {
        id,
        tag: t(a.cardTag),
        number: a.number == null ? String(i + 1).padStart(2, "0") : String(a.number).padStart(2, "0"),
        title: t(a.name),
        body: t(a.shortDescription),
        chips: records(a.homeCardLinks).map((link) => {
          const destination = Object.prototype.hasOwnProperty.call(link, "path") ? link.path : link.link;
          return {
            label: t(link.label),
            path: typeof destination === "string" && destination.trim() ? destination.trim() : null,
          };
        }).filter((link) => Boolean(link.label)),
        image: image(Object.prototype.hasOwnProperty.call(a, "image") ? a.image : "", at(mock.capabilities, i).image, t(a.name)),
        href: `/solutions#${id}`,
      };
    }),
    stats: stats.map((stat, i) => ({ id: `stat-${i}`, value: t(stat.value), label: t(stat.label), needsConfirmation: false })),
    values: pillars.map((pillar, i) => {
      const number = pillar.number == null ? String(i + 1).padStart(2, "0") : String(pillar.number);
      return { id: number, number, title: t(pillar.title), body: t(pillar.description) };
    }),
    industries: industryCards,
    defaultIndustryId,
    compliance: docCards.map((card, i) => ({
      id: `doc-${i}`,
      letter: "ABCD"[i] ?? String(i + 1),
      title: t(card.title),
      body: localized(card.description, locale),
      chips: Array.isArray(card.tags) ? card.tags.filter((tag): tag is string => typeof tag === "string").map(normalizeEditorMarkup) : [],
    })),
    ecosystem: { left: ecosystemCard(0, "group"), right: ecosystemCard(1, "client") },
  };
}

// One request per render, shared by the hero and the rest of the page.
export const fetchSections = cache(async (): Promise<Section[] | null> => {
  const api = getPublicApiClient();
  try {
    const { data } = await api.get<{ data?: { sections?: unknown } }>("/api/v1/public/pages-home/home");
    return Array.isArray(data?.data?.sections)
      ? data.data.sections.filter((section): section is Section => isRecord(section))
      : [];
  } catch (err) {
    console.warn("[api/home] falling back to mock data:", (err as Error).message);
    return null;
  }
});

/** Public API data when available; otherwise use the bundled mock JSON. */
export async function getHomeData(locale: string): Promise<HomeData> {
  const mock = mocks[locale] ?? mocks.ar;
  const sections = await fetchSections();
  if (!sections) return mock;
  try {
    return toHomeData(sections, locale, mock);
  } catch (err) {
    console.warn("[api/home] unexpected data shape, using mock data:", (err as Error).message);
    return mock;
  }
}

export type HeroSlide = {
  eyebrow: string;
  title: string;
  lead: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
};

/** Slide 1 = CMS "hero", slide 2 = CMS "introBanner". Null when the API is unavailable. */
export async function getHomeHero(locale: string) {
  const sections = await fetchSections();
  if (!sections) return null;
  const heroSection = sections.find((s) => s.key === "hero");
  const hero = isRecord(heroSection?.content) ? heroSection.content : {};
  const introSection = sections.find((s) => s.key === "introBanner");
  const intro = isRecord(introSection?.content) ? introSection.content : {};
  const t = (value: unknown) => localized(value, locale) ?? "";
  // "/#capabilities" is an in-page anchor; other routes get their locale prefix from <Button>.
  const button = (value: unknown) => {
    const raw = isRecord(value) ? value : {};
    const hrefValue = typeof raw.link === "string" ? safeHref(raw.link) : null;
    const href = hrefValue && !hrefValue.startsWith("//")
      ? hrefValue.startsWith("/#") ? hrefValue.slice(1) : hrefValue.replace(/(?<=.)\/(?=$|[?#])/, "")
      : "";
    return { label: t(raw.label), href };
  };
  const slide = (record: ApiRecord, eyebrowKey: string, titleKey: string, leadKey: string): HeroSlide => ({
    eyebrow: t(record[eyebrowKey]),
    title: t(record[titleKey]),
    lead: t(record[leadKey]),
    primary: button(record.button1),
    secondary: button(record.button2),
  });

  return {
    image: publicMediaField(hero.backgroundImage) ?? "",
    one: slide(hero, "kicker", "heading", "summary"),
    two: slide(intro, "label", "heading", "supportingText"),
  };
}
