import "./_Capabilities.scss";
import { getHomeSection } from "@/lib/api/homeCopy";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import { richTags } from "@/lib/richTags";
import type { CapabilityCard } from "@/types/home";
import CapabilitiesSlider from "./CapabilitiesSlider";

export default async function Capabilities({ cards }: { cards: CapabilityCard[] }) {
  const { t } = await getHomeSection("Capabilities");

  return (
    <section className="capabilities_section" id="capabilities" aria-labelledby="capabilities-title">
      <div className="container">
        <div className="row capabilities_section__row">
          <div className="col-12 col-lg-5 col-xl-4">
            <SectionTag>{t("tag")}</SectionTag>
            <h2 id="capabilities-title" className="capabilities_section__title">
              {t.rich("title", richTags)}
            </h2>
            <p className="capabilities_section__body">{t("body")}</p>
          </div>
          <div className="col-12 col-lg-7 col-xl-8 capabilities_section__slider_col" data-reveal="up">
            <CapabilitiesSlider
              cards={cards}
              labels={{ region: t("carouselLabel"), prev: t("prev"), next: t("next"), cardLink: t("cardLink") }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}