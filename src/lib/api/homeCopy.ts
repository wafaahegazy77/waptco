import "server-only";
import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { resolvePublicMediaUrl } from "@/lib/api";
import { fetchSections } from "@/lib/api/home";

type Text = { en: string; ar: string };
type Button = { label: Text; link: string };
type Content = Partial<Record<string, Text>> & {
  button?: Button;
  button1?: Button;
  button2?: Button;
  image?: string | null;
  groupLogo?: string | null;
  imagePanel?: string | null;
};
type Info = { headOffice?: Text; businessHours?: Text };

/** CMS section and field behind every translation key, per Home namespace. */
const fields = {
  About: ["aboutWaptco", { tag: "label", title: "statement", missionBody: "missionLine", body: "description" }],
  Capabilities: ["coreAreas", { tag: "label", title: "heading", body: "intro" }],
  Why: ["howWeDeliver", { tag: "label", title: "heading", commitmentLabel: "cardLabel", commitmentBody: "cardText" }],
  Industries: ["industries", { tag: "label", title: "heading", intro: "intro" }],
  Compliance: ["documentation", { tag: "label", title: "heading", body: "intro" }],
  Ecosystem: ["ecosystem", { tag: "label", title: "heading", body: "text" }],
  Contact: ["contact", { tag: "label", title: "heading", body: "text", badgeTitle: "imagePanelTitle", badgeBody: "imagePanelSubtitle" }],
} as const;

const toHref = (link: string) => (link.startsWith("/#") ? link.slice(1) : link.replace(/(?<=.)\/(?=$|[?#])/, ""));

/**
 * Same calls as next-intl's t() / t.rich(), but CMS text wins. Empty fields and
 * an unavailable API fall back to the translation files.
 */
export async function getHomeSection(namespace: keyof typeof fields) {
  const locale = await getLocale();
  const t = await getTranslations(namespace);
  const [key, map] = fields[namespace];
  const section = (await fetchSections())?.find((s) => s.key === key);
  const content = (section?.content ?? {}) as Content;
  const pick = (v?: Text) => (v ? (locale === "ar" ? v.ar || v.en : v.en) : "");

  const copy: Record<string, string> = {};
  for (const [name, field] of Object.entries(map as Record<string, string>)) {
    const value = pick(content[field] as Text | undefined);
    if (value) copy[name] = value;
  }
  const buttons: Record<string, Button | undefined> = {
    discover: content.button,
    cta: content.button,
    primaryCta: content.button1,
    secondaryCta: content.button2,
  };
  for (const [name, button] of Object.entries(buttons)) {
    const value = pick(button?.label);
    if (value) copy[name] = value;
  }
  const info = (section?.external as { contactInfo?: Info } | null)?.contactInfo;
  for (const [name, value] of [["officeLine", pick(info?.headOffice)], ["hoursLine", pick(info?.businessHours)]]) {
    if (value) Object.assign(copy, { [`${name}1`]: value, [`${name}2`]: "" });
  }

  const text = (name: string) => copy[name] ?? t(name);
  const media = content.image ?? content.groupLogo ?? content.imagePanel;

  return {
    t: Object.assign(text, {
      rich: (name: string, tags: Parameters<typeof t.rich>[1]): ReactNode => copy[name] ?? t.rich(name, tags),
    }),
    image: resolvePublicMediaUrl(media),
    href: <F extends string | null>(which: "button" | "button1" | "button2", fallback: F): string | F => {
      const link = content[which]?.link;
      return link ? toHref(link) : fallback;
    },
  };
}
