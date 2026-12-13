import "./_Navbar.scss";
import "./_SolutionsMega.scss";
import { getLocale, getTranslations } from "next-intl/server";
import { richTags } from "@/lib/richTags";
import NavbarClient, { type MegaData } from "./NavbarClient";
import { navItems, enquiryHref, solutionsMenu, solutionsRelated } from "./navbarData";
import { routes } from "@/lib/routes";

export default async function Navbar() {
  const t = await getTranslations("Navbar");
  const tc = await getTranslations("Common");
  const locale = await getLocale();

  const mega: MegaData = {
    eyebrow: t("mega.eyebrow"),
    title: t.rich("mega.title", richTags),
    body: t("mega.body"),
    overview: { label: t("mega.overview"), href: routes.solutions },
    toggle: t("mega.toggle"),
    regionLabel: t("mega.regionLabel"),
    relatedLabel: t("mega.related"),
    cards: solutionsMenu.map((c) => ({
      key: c.key,
      number: c.number,
      href: c.href,
      image: { src: c.image, w: c.w, h: c.h },
      title: t(`mega.cards.${c.key}.title`),
      kicker: t(`mega.cards.${c.key}.kicker`),
    })),
    related: solutionsRelated.map((r) => ({ key: r.key, href: r.href, label: t(`mega.relatedLinks.${r.key}`) })),
  };

  return (
    <NavbarClient
      locale={locale}
      items={navItems.map((i) => ({ key: i.key, href: i.href, label: t(i.key) }))}
      labels={{
        aria: t("ariaLabel"),
        cta: t("cta"),
        open: t("openMenu"),
        close: t("closeMenu"),
        lang: t("switchLanguage"),
        langLabel: t("switchLanguageLabel"),
        logoAlt: tc("logoAlt"),
      }}
      enquiryHref={enquiryHref}
      mega={mega}
    />
  );
}
