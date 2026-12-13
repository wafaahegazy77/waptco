import "./_Footer.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import Button from "@/components/ui/Button/Button";
import { creditLink, footerCompany, footerSolutions, socialLinks } from "./footerData";
import { enquiryHref } from "../Navbar/navbarData";

export default async function Footer() {
  const t = await getTranslations("Footer");
  const tc = await getTranslations("Common");

  return (
    <footer className="site_footer">
      <div className="container">
        <div className="row site_footer__top">
          <div className="col-12 col-lg-4 site_footer__brand">
            <Image
              src="/images/shared/logo/waptco-logo-white.webp"
              alt={tc("logoAlt")}
              width={1204}
              height={233}
              sizes="122px"
              className="site_footer__logo"
              loading="lazy"
            />
            <p>
              {t("tagline1")}
              <br />
              {t("tagline2")}
            </p>
            <ul className="site_footer__social" aria-label={t("socialLabel")}>
              {socialLinks.map((s) => (
                <li key={s.id}>
                  <SmartLink href={s.href} ariaLabel={s.label} className="site_footer__social_link">
                    <Image src={s.icon} alt="" width={108} height={108} loading="lazy" />
                  </SmartLink>
                </li>
              ))}
            </ul>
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
                  <SmartLink href={l.href}>{t(`links.${l.key}`)}</SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-12 col-md-4 col-lg-3 site_footer__col">
            <h2>{t("enquiries")}</h2>
            <p>{t("enquiriesBody")}</p>
            <Button href={enquiryHref} variant="white" className="site_footer__cta">
              {t("cta")}
            </Button>
          </div>
        </div>

        <div className="site_footer__bottom">
          <div className="site_footer__legal">
            <p>{t("copyright")}</p>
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
