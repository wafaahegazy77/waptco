import "./_Ecosystem.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getHomeSection } from "@/lib/api/homeCopy";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import { richTags } from "@/lib/richTags";
import type { HomeData } from "@/types/home";
import EditorText from "@/components/ui/EditorText/EditorText";

/**
 * Motion (CSS, triggered by MotionDirector via data-reveal):
 *  1. the logo card lands and sends out two water-ripple rings,
 *  2. connector lines draw outwards and the side cards slide out from behind the logo,
 *  3. a light pulse keeps travelling along the connectors,
 *  4. the "TAMIMI ENERGY" outline watermark is drawn stroke by stroke.
 */
export default async function Ecosystem({ cards }: { cards: HomeData["ecosystem"] }) {
  const { t, image } = await getHomeSection("Ecosystem");
  const tc = await getTranslations("Common");

  return (
    <section className="eco_section" aria-labelledby="eco-title">
      <div className="container">
        <header className="eco_section__head">
          <SectionTag><EditorText>{t("tag")}</EditorText></SectionTag>
          <h2 id="eco-title" className="eco_section__title">
            <EditorText>{t.rich("title", richTags)}</EditorText>
          </h2>
          <p className="eco_section__body"><EditorText>{t("body")}</EditorText></p>
        </header>

        <div className="eco_section__diagram" data-reveal="eco">
          <div className="eco_section__logo_card">
            <span className="eco_section__ripple" aria-hidden="true" />
            <span className="eco_section__ripple eco_section__ripple--2" aria-hidden="true" />
            {(image === undefined || image) && <Image src={image ?? "/images/shared/logo/waptco-logo.webp"} alt={tc("logoAlt")} width={390} height={111} sizes="232px" loading="lazy" />}
            <span className="eco_section__caption" lang="en" dir="ltr">
              {t("logoCaption")}
            </span>
          </div>
          {[cards.left, cards.right].filter((card) => card !== null).map((card, i) => (
            <div key={card.id} className={`eco_card eco_card--${i === 0 ? "start" : "end"}`}>
              <span className="eco_card__pulse" aria-hidden="true" />
              <p className="eco_card__eyebrow"><EditorText>{card.eyebrow}</EditorText></p>
              <h3><EditorText>{card.title}</EditorText></h3>
              <p><EditorText>{card.body}</EditorText></p>
            </div>
          ))}
        </div>
      </div>
      <svg className="eco_section__watermark" data-reveal="draw" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
        <text x="800" y="186" textAnchor="middle" textLength="1540" lengthAdjust="spacingAndGlyphs" lang="en">
          <EditorText>{t("watermark")}</EditorText>
        </text>
      </svg>
    </section>
  );
}
