import "./_IndustriesHero.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import PageIntro from "@/components/ui/PageIntro/PageIntro";
import IntroMotion from "@/components/animations/IntroMotion";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import Button from "@/components/ui/Button/Button";
import { richTags } from "@/lib/richTags";
import type { HeroCard, IndustriesCopy } from "@/types/industries";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function IndustriesHero({ cards, copy }: { cards: HeroCard[]; copy?: IndustriesCopy["hero"] }) {
  const t = await getTranslations("IndustriesPage.hero");
  const tc = await getTranslations("Common");

  return (
    <IntroMotion>
      <section className="ind_hero" aria-labelledby="page-title">
        <div className="container page_hero_pad">
          <div className="row ind_hero__row">
            <div className="col-12 col-lg-6">
              <PageIntro crumbs={[{ label: tc("home"), href: "/" }, { label: t("crumb") }]} crumbsLabel={tc("breadcrumbLabel")} tag={copy?.tag ?? t("tag")} title={copy?.title ?? t.rich("title", richTags)}>
                {copy?.cta !== "" && <Button href={copy?.href ?? "#applications"} withArrow arrowIcon="down"><EditorText>{copy?.cta ?? t("cta")}</EditorText></Button>}
              </PageIntro>
            </div>
            <div className="col-12 col-lg-6">
              <ul className="ind_hero__cards">
                {cards.map((c, i) => (
                  <li key={c.id} data-intro-media className={`ind_hero__card ind_hero__card--${i + 1}`}>
                    <a href={c.href}>
                      {c.image.src && <Image src={c.image.src} alt="" width={c.image.width} height={c.image.height} sizes="(min-width: 992px) 490px, 92vw" priority={i === 0} />}
                      <span className="ind_hero__card_label"><EditorText>{c.title}</EditorText></span>
                      <span className="ind_hero__card_icon" aria-hidden="true">
                        <ArrowRight size={14} />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </IntroMotion>
  );
}
