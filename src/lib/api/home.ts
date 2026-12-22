import "server-only";
import { cache } from "react";
import type { HomeData, ImageAsset } from "@/types/home";
import { getPublicApiClient, publicMediaField, safeHref } from "@/lib/api";
import { normalizeEditorMarkup } from "@/lib/api/normalize";
import homeAr from "@/mock-api/home.ar.json";
import homeEn from "@/mock-api/home.en.json";

const mocks: Record<string, HomeData> = { ar: homeAr as HomeData, en: homeEn as HomeData };

type Text = { en: string; ar: string };
type Item = { title: Text; description: Text };
type Section = { key: string; content: Record<string, unknown>; external: unknown };

/** Maps the CMS sections of GET /api/v1/public/pages-home/home to HomeData. */
function toHomeData(sections: Section[], locale: string, mock: HomeData): HomeData {
  const t = (v?: Text) => normalizeEditorMarkup(v ? (locale === "ar" ? v.ar || v.en : v.en) : "");
  const section = (key: string) => {
    const s = sections.find((x) => x.key === key);
    if (!s) throw new Error(`missing section "${key}"`);
    return s;
  };
  // Backend upload paths resolve against the public API; keep the bundled image when absent.
  const image = (src: unknown, fallback: ImageAsset, alt: string): ImageAsset => {
    const resolved = publicMediaField(src);
    if (resolved === null) return fallback;
    return { ...fallback, src: resolved || null, srcMobile: undefined, alt };
  };
  const at = <T>(list: T[], i: number) => list[i % list.length];

  const intro = section("introBanner").content as { rotatingKeywords: Text[] };
  const about = section("aboutWaptco").content as { steps: Item[] };
  const areas = section("coreAreas").external as {
    key: string; number: string; cardTag: Text; name: Text; shortDescription: Text;
    image: string | null; homeCardLinks: { label: Text; link?: string | null; path?: string | null }[];
  }[];
  const deliver = section("howWeDeliver").content as {
    stats: { value: Text; label: Text }[];
    pillars: (Item & { number: string })[];
  };
  const industries = section("industries").external as {
    key: string; name: Text; shortDescription: Text; linkLabel?: Text; buttonLink?: string | null;
  }[];
  const docs = section("documentation").content as { cards: (Item & { tags: string[] })[] };
  const eco = section("ecosystem").content as { blocks: (Item & { label: Text })[] };
  const [left, right] = eco.blocks.map((b, i) => ({
    id: i ? "client" : "group", eyebrow: t(b.label), title: t(b.title), body: t(b.description),
  }));

  return {
    marquee: intro.rotatingKeywords.map((k, i) => ({ id: `kw-${i}`, label: t(k), emphasis: at(mock.marquee, i).emphasis })),
    approach: about.steps.map((s, i) => ({ id: `step-${i}`, numeral: ["i", "ii", "iii"][i], title: t(s.title), body: t(s.description) })),
    capabilities: areas.map((a, i) => ({
      id: a.key,
      tag: t(a.cardTag),
      number: a.number,
      title: t(a.name),
      body: t(a.shortDescription),
      chips: a.homeCardLinks.map((link) => {
        const destination = link.path ?? link.link;
        return {
          label: t(link.label),
          path: typeof destination === "string" && destination.trim() ? destination.trim() : null,
        };
      }).filter((link) => Boolean(link.label)),
      image: image(a.image, at(mock.capabilities, i).image, t(a.name)),
      href: `/solutions#${a.key}`,
    })),
    stats: deliver.stats.map((s, i) => ({ id: `stat-${i}`, value: t(s.value), label: t(s.label), needsConfirmation: false })),
    values: deliver.pillars.map((p) => ({ id: p.number, number: p.number, title: t(p.title), body: t(p.description) })),
    industries: industries.map((x, i) => ({
      id: x.key,
      label: t(x.name),
      title: t(x.name),
      body: t(x.shortDescription) || null,
      image: at(mock.industries, i).image,
      cta: {
        label: t(x.linkLabel),
        href: (() => {
          const href = safeHref(x.buttonLink);
          return href && !href.startsWith("//") ? href : null;
        })(),
      },
    })),
    defaultIndustryId: mock.defaultIndustryId,
    compliance: docs.cards.map((c, i) => ({
      id: `doc-${i}`,
      letter: "ABCD"[i],
      title: t(c.title),
      body: t(c.description) || null,
      chips: c.tags.map(normalizeEditorMarkup),
    })),
    ecosystem: { left, right },
  };
}

// One request per render, shared by the hero and the rest of the page.
export const fetchSections = cache(async (): Promise<Section[] | null> => {
  const api = getPublicApiClient();
  try {
    const { data } = await api.get<{ data: { sections: Section[] } }>("/api/v1/public/pages-home/home");
    return data.data.sections;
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

type CmsButton = { label: Text; link: string };

/** Slide 1 = CMS "hero", slide 2 = CMS "introBanner". Null when the API is unavailable. */
export async function getHomeHero(locale: string) {
  const sections = await fetchSections();
  const hero = sections?.find((s) => s.key === "hero")?.content as
    | { kicker: Text; heading: Text; summary: Text; backgroundImage: string | null; button1: CmsButton; button2: CmsButton }
    | undefined;
  const intro = sections?.find((s) => s.key === "introBanner")?.content as
    | { label: Text; heading: Text; supportingText: Text; button1: CmsButton; button2: CmsButton }
    | undefined;
  if (!hero || !intro) return null;

  const t = (v: Text) => normalizeEditorMarkup(locale === "ar" ? v.ar || v.en : v.en);
  // "/#capabilities" is an in-page anchor; other routes get their locale prefix from <Button>.
  const button = (b: CmsButton) => ({
    label: t(b.label),
    href: b.link.startsWith("/#") ? b.link.slice(1) : b.link.replace(/(?<=.)\/(?=$|[?#])/, ""),
  });
  const slide = (eyebrow: Text, title: Text, lead: Text, c: { button1: CmsButton; button2: CmsButton }): HeroSlide => ({
    eyebrow: t(eyebrow),
    title: t(title),
    lead: t(lead),
    primary: button(c.button1),
    secondary: button(c.button2),
  });

  return {
    image: hero.backgroundImage === undefined ? null : publicMediaField(hero.backgroundImage),
    one: slide(hero.kicker, hero.heading, hero.summary, hero),
    two: slide(intro.label, intro.heading, intro.supportingText, intro),
  };
}
