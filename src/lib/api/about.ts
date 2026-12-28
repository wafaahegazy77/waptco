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
  if (!Object.prototype.hasOwnProperty.call(content, key)) return null;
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

function buttonLabel(content: Record<string, unknown>, key: string, locale: string, fallback: Record<string, unknown>, authoritative: boolean): string | null {
  if (Object.prototype.hasOwnProperty.call(content, key)) {
    const button = content[key];
    if (button === null) return "";
    if (isRecord(button) && Object.prototype.hasOwnProperty.call(button, "label")) return localized(button.label, locale);
  }
  const button = fallback[key];
  if (button === null) return "";
  if (isRecord(button)) return localized(button.label, locale);
  return authoritative ? "" : null;
}

function labelValues(
  value: unknown,
  locale: string,
  fallbacks: LabelValue[],
  labelKey = "label",
  valueKey = "value",
): LabelValue[] {
  if (value === null) return [];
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
  if (value === null) return [];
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

function pageCopy(sections: ApiSection[], locale: string, authoritative: boolean): AboutPageCopy {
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
  const text = (record: Record<string, unknown>, key: string) => textAt(record, key, locale) ?? (authoritative ? "" : null);
  const contactText = (key: string) => textAt(contact, key, locale)
    ?? textAt(externalContent, key, locale)
    ?? (authoritative ? "" : null);
  const image = (record: Record<string, unknown>, key: string) => imageAt(record, key) ?? (authoritative ? "" : null);
  const hasOverviewField = (key: string) => Object.prototype.hasOwnProperty.call(overview, key);

  return {
    hero: {
      eyebrow: text(hero, "eyebrow"),
      heading: text(hero, "heading"),
      image: image(hero, "image"),
    },
    overview: {
      label: text(overview, hasOverviewField("label") ? "label" : "heading"),
      title: hasOverviewField("title")
        ? text(overview, "title")
        : hasOverviewField("label") ? text(overview, "heading") : "",
      paragraph: text(overview, hasOverviewField("paragraph") ? "paragraph" : "description"),
    },
    visionMission: {
      label: text(visionMission, "label"),
      vision: text(visionMission, "vision"),
      mission: text(visionMission, "mission"),
      badge: text(visionMission, "badge"),
    },
    whySection: {
      label: text(why, "label"),
      heading: text(why, "heading"),
      image: image(why, "image"),
    },
    group: {
      label: text(group, "label"),
      heading: text(group, "heading"),
      paragraph: text(group, "paragraph"),
      image: image(group, "image"),
    },
    contact: {
      label: contactText("label"),
      heading: contactText("heading"),
      text: contactText("text"),
      button1Label: buttonLabel(contact, "button1", locale, externalContent, authoritative),
      button1Href: linkAt(contact, "button1") ?? linkAt(externalContent, "button1") ?? (authoritative ? "" : null),
      button2Label: buttonLabel(contact, "button2", locale, externalContent, authoritative),
      button2Href: linkAt(contact, "button2") ?? linkAt(externalContent, "button2") ?? (authoritative ? "" : null),
      image: imageAt(contact, "imagePanel") ?? imageAt(externalContent, "imagePanel") ?? (authoritative ? "" : null),
      imageTitle: contactText("imagePanelTitle"),
      imageSubtitle: contactText("imagePanelSubtitle"),
      headOffice: text(contactInfo, "headOffice"),
      businessHours: text(contactInfo, "businessHours"),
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
    if (!Array.isArray(sections)) return { facts: [], pillars: [], why: [], content: pageCopy([], locale, true) };

    const find = (key: string) => sections.find((item) => item.key === key);
    const hero = contentOf(find("hero"));
    const overview = contentOf(find("overview"));
    const whySection = contentOf(find("whyWaptco"));
    const facts = labelValues(hero.keyFacts, locale, []);
    const pillars = labelValues(overview.cards, locale, [], "title", "description");
    const why = whyItems(whySection.items, locale, []);

    return {
      facts,
      pillars,
      why,
      content: pageCopy(sections, locale, true),
    };
  } catch (error) {
    console.warn("[api/about] falling back to mock data:", (error as Error).message);
    return { ...fallback, content: {} };
  }
});
