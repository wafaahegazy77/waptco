import "./_Footer.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import Button from "@/components/ui/Button/Button";
import { creditLink, footerCompany, footerSolutions, socialLinks } from "./footerData";
import { enquiryHref } from "../Navbar/navbarData";
import { getPublicFooterData, localizedText, solutionAnchorHref } from "@/lib/api/global";
import { resolvePublicMediaUrl, safeHref } from "@/lib/api";
import { getLocale } from "next-intl/server";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function Footer() {
  const t = await getTranslations("Footer");
  const tc = await getTranslations("Common");
  const locale = await getLocale();
  const apiFooter = await getPublicFooterData();
  const logo = apiFooter?.logo === "" ? "" : resolvePublicMediaUrl(apiFooter?.logo) ?? "/images/shared/logo/waptco-logo-white.webp";
  const footerSolutionsByKey = new Map(apiFooter?.solutions.map((item) => [item.key, item]) ?? []);
  const visibleSocialLinks = socialLinks.flatMap((social) => {
    const sourceHref = apiFooter ? apiFooter.socialLinks[social.id] : social.href;
    const href = typeof sourceHref === "string" ? safeHref(sourceHref) : null;
    return href && /^https?:\/\//i.test(href) ? [{ ...social, href }] : [];
  });

  return (
    <footer className="site_footer">
      <div className="container">
        <div className="row site_footer__top">
          <div className="col-12 col-lg-4 site_footer__brand">
            {logo && <Image
              src={logo}
              alt={tc("logoAlt")}
              width={1204}
              height={233}
              sizes="122px"
              className="site_footer__logo"
              loading="lazy"
              unoptimized
            />}
            <p>
              <EditorText>{localizedText(apiFooter?.tagline, locale) ?? <>{t("tagline1")}<br />{t("tagline2")}</>}</EditorText>
            </p>
            {visibleSocialLinks.length > 0 && (
              <ul className="site_footer__social" aria-label={t("socialLabel")}>
                {visibleSocialLinks.map((s) => (
                  <li key={s.id}>
                    <SmartLink href={s.href} ariaLabel={s.label} className="site_footer__social_link">
                      <Image src={s.icon} alt="" width={108} height={108} loading="lazy" />
                    </SmartLink>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav className="col-6 col-md-4 col-lg-2 site_footer__col" aria-labelledby="ft-company">
            <h2 id="ft-company">{t("company")}</h2>
            <ul>
              {footerCompany.map((l) => (
                <li key={l.key}>
                  <SmartLink href={l.href}>{t(`links.${l.key}`)}</SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="col-6 col-md-4 col-lg-3 site_footer__col" aria-labelledby="ft-solutions">
            <h2 id="ft-solutions">{t("solutions")}</h2>
            <ul>
              {footerSolutions.map((l) => (
                <li key={l.key}>
                  <SmartLink
                    href={solutionAnchorHref(footerSolutionsByKey.get(l.key === "waterTech" ? "technologies" : l.key)?.anchor, l.href)}
                  >
                    <EditorText>{localizedText(footerSolutionsByKey.get(l.key === "waterTech" ? "technologies" : l.key)?.name, locale) ?? t(`links.${l.key}`)}</EditorText>
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-12 col-md-4 col-lg-3 site_footer__col">
            <h2>{t("enquiries")}</h2>
            <p><EditorText>{localizedText(apiFooter?.enquiriesText, locale) ?? t("enquiriesBody")}</EditorText></p>
            <Button href={enquiryHref} variant="white" className="site_footer__cta">
              <EditorText>{t("cta")}</EditorText>
            </Button>
          </div>
        </div>

        <div className="site_footer__bottom">
          <div className="site_footer__legal">
            <p><EditorText>{localizedText(apiFooter?.copyright, locale) ?? t("copyright")}</EditorText></p>
            <ul>
              <li>{t("privacy")}</li>
              <li aria-hidden="true">•</li>
              <li>{t("terms")}</li>
            </ul>
          </div>
          <p className="site_footer__credit">
            {t("credit")}{" "}
            <a href={creditLink} target="_blank" rel="noopener">
              {t("creditName")}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
