import "server-only";
import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { resolvePublicMediaUrl, safeHref } from "@/lib/api";
import { fetchSections } from "@/lib/api/home";
import { localizedPublicText, normalizeEditorText } from "@/lib/api/normalize";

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
 * Same calls as next-intl's t() / t.rich(). A failed API request uses local
 * translations; a successful response keeps omitted or cleared CMS fields blank.
 */
export async function getHomeSection(namespace: keyof typeof fields) {
  const locale = await getLocale();
  const t = await getTranslations(namespace);
  const [key, map] = fields[namespace];
  const sections = await fetchSections();
  const cmsAvailable = sections !== null;
  const section = sections?.find((s) => s.key === key);
  const content = (section?.content ?? {}) as Content;
  const pick = (value?: Text) => localizedPublicText(value, locale) ?? "";

  const copy: Record<string, string> = {};
  for (const [name, field] of Object.entries(map as Record<string, string>)) {
    const value = pick(content[field] as Text | undefined);
    if (cmsAvailable) {
      copy[name] = section && Object.prototype.hasOwnProperty.call(content, field)
        ? name === "watermark" ? normalizeEditorText(value) : value
        : "";
    }
  }
  const buttons: Record<string, "button" | "button1" | "button2"> = {
    discover: "button",
    cta: "button",
    primaryCta: "button1",
    secondaryCta: "button2",
  };
  for (const [name, field] of Object.entries(buttons)) {
    const button = content[field];
    if (cmsAvailable) {
      if (!section || !Object.prototype.hasOwnProperty.call(content, field) || button === null) {
        copy[name] = "";
      } else if (button && Object.prototype.hasOwnProperty.call(button, "label")) {
        copy[name] = pick(button.label);
      } else {
        copy[name] = "";
      }
    }
  }
  const external = section?.external as { contactInfo?: Info | null } | null | undefined;
  const info = external?.contactInfo;
  for (const [name, value] of [["officeLine", pick(info?.headOffice)], ["hoursLine", pick(info?.businessHours)]]) {
    if (cmsAvailable) {
      Object.assign(copy, { [`${name}1`]: value, [`${name}2`]: "" });
    }
  }

  const text = (name: string) => copy[name] ?? t(name);
  const mediaKey = ["image", "groupLogo", "imagePanel"].find((field) => Object.prototype.hasOwnProperty.call(content, field));
  const rawMedia = mediaKey ? content[mediaKey] : undefined;
  const media = typeof rawMedia === "string" || rawMedia === null ? rawMedia : undefined;

  return {
    t: Object.assign(text, {
      rich: (name: string, tags: Parameters<typeof t.rich>[1]): ReactNode => copy[name] ?? t.rich(name, tags),
    }),
    image: cmsAvailable ? resolvePublicMediaUrl(media) ?? "" : undefined,
    href: <F extends string | null>(which: "button" | "button1" | "button2", fallback: F): string | null | F => {
      const button = content[which];
      if (cmsAvailable) {
        if (!section || !Object.prototype.hasOwnProperty.call(content, which) || button === null) return null;
        if (!button || !Object.prototype.hasOwnProperty.call(button, "link") || typeof button.link !== "string") return null;
        const safe = safeHref(button.link);
        return safe && !safe.startsWith("//") ? toHref(safe) : null;
      }
      const link = button?.link;
      return link ? toHref(link) : fallback;
    },
  };
}
