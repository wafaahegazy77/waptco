import "./_ResourcesHero.scss";
import type { CSSProperties } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import PageIntro from "@/components/ui/PageIntro/PageIntro";
import IntroMotion from "@/components/animations/IntroMotion";
import Button from "@/components/ui/Button/Button";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import type { ResourcesCopy } from "@/types/resources";
import EditorText from "@/components/ui/EditorText/EditorText";

/** Decorative document covers, built in HTML/CSS (crisp at any size, translatable, no "SAMPLE" watermark). */
const docs = ["presentation", "brochure", "profile"] as const;

export default async function ResourcesHero({ copy }: { copy?: ResourcesCopy["hero"] }) {
  const t = await getTranslations("ResourcesPage.hero");
  const tc = await getTranslations("Common");

  return (
    <IntroMotion>
      <section className="res_hero" aria-labelledby="page-title">
        <div className="container page_hero_pad">
          <div className="row res_hero__row">
            <div className="col-12 col-lg-6">
              <PageIntro crumbs={[{ label: tc("home"), href: "/" }, { label: t("crumb") }]} crumbsLabel={tc("breadcrumbLabel")} tag={copy?.tag ?? t("tag")} title={copy?.title ?? t.rich("title", richTags)} lead={copy?.lead ?? t("lead")}>
                {(copy?.primaryLabel ?? t("ctaPrimary")) !== "" && <Button href={copy?.primaryHref ?? routes.resourcesLibrary} withArrow><EditorText>{copy?.primaryLabel ?? t("ctaPrimary")}</EditorText></Button>}
                {(copy?.secondaryLabel ?? t("ctaSecondary")) !== "" && <Button href={copy?.secondaryHref ?? routes.contactType("chemicals")} variant="outline"><EditorText>{copy?.secondaryLabel ?? t("ctaSecondary")}</EditorText></Button>}
              </PageIntro>
            </div>
            <div className="col-12 col-lg-6">
              <div className="res_hero__docs" aria-hidden="true">
                {docs.map((key, i) => (
                  <div key={key} className={`res_hero__doc res_hero__doc--${key}`} style={{ "--d": i } as CSSProperties}>
                    <div className="res_doc">
                      <span className="res_doc__band" />
                      <div className="res_doc__logo">
                        <Image src="/images/shared/logo/waptco-logo.webp" alt="" width={390} height={111} sizes="(min-width: 992px) 170px, 30vw" priority={i === 2} />
                      </div>
                      <div className="res_doc__meta">
                        <span className="res_doc__kicker">{t(`docs.${key}.kicker`)}</span>
                        <span className="res_doc__title">{t(`docs.${key}.title`)}</span>
                        <span className="res_doc__lines">
                          <i />
                          <i />
                          <i />
                        </span>
                      </div>
                      <span className="res_doc__sheen" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </IntroMotion>
  );
}
