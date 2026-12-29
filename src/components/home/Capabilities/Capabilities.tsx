import "./_Capabilities.scss";
import { getHomeSection } from "@/lib/api/homeCopy";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import EditorText from "@/components/ui/EditorText/EditorText";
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
            <SectionTag><EditorText>{t("tag")}</EditorText></SectionTag>
            <h2 id="capabilities-title" className="capabilities_section__title">
              <EditorText>{t.rich("title", richTags)}</EditorText>
            </h2>
            <p className="capabilities_section__body"><EditorText>{t("body")}</EditorText></p>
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
