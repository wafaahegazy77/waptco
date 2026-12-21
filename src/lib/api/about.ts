import "server-only";
import { cache } from "react";
import type { AboutData, AboutPageCopy, IconKey, LabelValue, WhyItem } from "@/types/about";
import { getPublicApiClient, publicMediaField, safeHref } from "@/lib/api";
import { localizedPublicText } from "@/lib/api/normalize";
import aboutAr from "@/mock-api/about.ar.json";
import aboutEn from "@/mock-api/about.en.json";

type ApiSection = { key?: unknown; content?: unknown; external?: unknown };
type MockAbout = Omit<AboutData, "content">;

const mocks: Record<string, MockAbout> = {
  ar: aboutAr as MockAbout,
  en: aboutEn as MockAbout,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function localized(value: unknown, locale: string): string | null {
  return localizedPublicText(value, locale);
}

function contentOf(section: ApiSection | undefined): Record<string, unknown> {
  return isRecord(section?.content) ? section.content : {};
}

function textAt(content: Record<string, unknown>, key: string, locale: string): string | null {
  return localized(content[key], locale);
}

function imageAt(content: Record<string, unknown>, key: string): string | null {
  return publicMediaField(content[key]);
}

function linkAt(content: Record<string, unknown>, key: string): string | null {
  const button = content[key];
  if (button === null) return "";
  if (!isRecord(button)) return null;
  if (Object.prototype.hasOwnProperty.call(button, "link") && typeof button.link !== "string") return "";
  if (typeof button.link !== "string") return null;
  if (!button.link.trim()) return "";
  const safe = safeHref(button.link);
  if (!safe || safe.startsWith("//")) return null;
  return safe.startsWith("/") && !safe.startsWith("//") ? safe.replace(/\/+([?#]|$)/, "$1") || "/" : safe;
}

function buttonLabel(content: Record<string, unknown>, key: string, locale: string, fallback: Record<string, unknown>): string | null {
  if (Object.prototype.hasOwnProperty.call(content, key)) {
    const button = content[key];
    if (button === null) return "";
    if (isRecord(button) && Object.prototype.hasOwnProperty.call(button, "label")) return localized(button.label, locale);
  }
  const button = fallback[key];
  if (button === null) return "";
  return isRecord(button) ? localized(button.label, locale) : null;
}

function labelValues(
  value: unknown,
  locale: string,
  fallbacks: LabelValue[],
  labelKey = "label",
  valueKey = "value",
): LabelValue[] {
  if (!Array.isArray(value)) return fallbacks;
  return value.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const fallback = fallbacks[index];
    const label = localized(item[labelKey], locale) ?? fallback?.label ?? null;
    const text = localized(item[valueKey], locale) ?? fallback?.value ?? null;
    if (!label || !text) return [];
    return [{ id: fallback?.id ?? `item-${index + 1}`, label, value: text }];
  });
}

function whyItems(value: unknown, locale: string, fallbacks: WhyItem[]): WhyItem[] {
  if (!Array.isArray(value)) return fallbacks;
  const icons: IconKey[] = ["globe", "chat", "flask"];
  return value.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const fallback = fallbacks[index];
    const title = localized(item.title, locale) ?? fallback?.title ?? null;
    const body = localized(item.description, locale) ?? fallback?.body ?? null;
    if (!title || !body) return [];
    return [{ id: fallback?.id ?? `why-${index + 1}`, icon: fallback?.icon ?? icons[index % icons.length], title, body }];
  });
}

function pageCopy(sections: ApiSection[], locale: string): AboutPageCopy {
  const section = (key: string) => sections.find((item) => item.key === key);
  const hero = contentOf(section("hero"));
  const overview = contentOf(section("overview"));
  const visionMission = contentOf(section("visionMission"));
  const why = contentOf(section("whyWaptco"));
  const group = contentOf(section("groupRelationship"));
  const contactSection = section("contact");
  const contact = contentOf(contactSection);
  const external = isRecord(contactSection?.external) ? contactSection.external : {};
  const externalContent = isRecord(external.content) ? external.content : {};
  const contactInfo = isRecord(external.contactInfo) ? external.contactInfo : {};

  return {
    hero: {
      eyebrow: textAt(hero, "eyebrow", locale),
      heading: textAt(hero, "heading", locale),
      image: imageAt(hero, "image"),
    },
    overview: {
      heading: textAt(overview, "heading", locale),
      paragraph: textAt(overview, "paragraph", locale),
    },
    visionMission: {
      label: textAt(visionMission, "label", locale),
      vision: textAt(visionMission, "vision", locale),
      mission: textAt(visionMission, "mission", locale),
      badge: textAt(visionMission, "badge", locale),
    },
    whySection: {
      label: textAt(why, "label", locale),
      heading: textAt(why, "heading", locale),
      image: imageAt(why, "image"),
    },
    group: {
      label: textAt(group, "label", locale),
      heading: textAt(group, "heading", locale),
      paragraph: textAt(group, "paragraph", locale),
      image: imageAt(group, "image"),
    },
    contact: {
      label: textAt(contact, "label", locale) ?? textAt(externalContent, "label", locale),
      heading: textAt(contact, "heading", locale) ?? textAt(externalContent, "heading", locale),
      text: textAt(contact, "text", locale) ?? textAt(externalContent, "text", locale),
      button1Label: buttonLabel(contact, "button1", locale, externalContent),
      button1Href: linkAt(contact, "button1") ?? linkAt(externalContent, "button1"),
      button2Label: buttonLabel(contact, "button2", locale, externalContent),
      button2Href: linkAt(contact, "button2") ?? linkAt(externalContent, "button2"),
      image: imageAt(contact, "imagePanel") ?? imageAt(externalContent, "imagePanel"),
      imageTitle: textAt(contact, "imagePanelTitle", locale) ?? textAt(externalContent, "imagePanelTitle", locale),
      imageSubtitle: textAt(contact, "imagePanelSubtitle", locale) ?? textAt(externalContent, "imagePanelSubtitle", locale),
      headOffice: textAt(contactInfo, "headOffice", locale),
      businessHours: textAt(contactInfo, "businessHours", locale),
    },
  };
}

export const getAboutData = cache(async (locale: string): Promise<AboutData> => {
  const fallback = mocks[locale] ?? mocks.ar;
  try {
    const { data } = await getPublicApiClient().get<{ data?: { sections?: ApiSection[] } }>(
      "/api/v1/public/pages-home/about",
      { headers: { Accept: "application/json" } },
    );
    const sections = data?.data?.sections;
    if (!Array.isArray(sections)) return { ...fallback, content: {} };

    const find = (key: string) => sections.find((item) => item.key === key);
    const hero = contentOf(find("hero"));
    const overview = contentOf(find("overview"));
    const whySection = contentOf(find("whyWaptco"));
    const whyFallback = fallback.why as WhyItem[];

    const facts = labelValues(hero.keyFacts, locale, fallback.facts);
    const pillars = labelValues(overview.cards, locale, fallback.pillars, "title", "description");
    const why = whyItems(whySection.items, locale, whyFallback);

    return {
      facts,
      pillars,
      why,
      content: pageCopy(sections, locale),
    };
  } catch (error) {
    console.warn("[api/about] falling back to mock data:", (error as Error).message);
    return { ...fallback, content: {} };
  }
});
