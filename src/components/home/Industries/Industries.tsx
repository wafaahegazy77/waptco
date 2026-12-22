import "./_Industries.scss";
import { getTranslations } from "next-intl/server";
import { getHomeSection } from "@/lib/api/homeCopy";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import { richTags } from "@/lib/richTags";
import type { IndustryTab } from "@/types/home";
import IndustriesTabs from "./IndustriesTabs";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function Industries({ tabs, defaultId }: { tabs: IndustryTab[]; defaultId: string }) {
  const { t } = await getHomeSection("Industries");
  const tc = await getTranslations("Common");
  const th = await getTranslations("Hero");

  return (
    <section className="industries_section" id="industries" aria-labelledby="industries-title">
      <div className="container">
        <div className="row industries_section__head">
          <div className="col-12 col-lg-7">
            <SectionTag><EditorText>{t("tag")}</EditorText></SectionTag>
            <h2 id="industries-title" className="industries_section__title">
              <EditorText>{t.rich("title", richTags)}</EditorText>
            </h2>
          </div>
          <div className="col-12 col-lg-5">
            <p className="industries_section__intro"><EditorText>{t("intro")}</EditorText></p>
          </div>
        </div>
      </div>
      <IndustriesTabs tabs={tabs} defaultId={defaultId} labels={{ tabs: t("tabsLabel"), pending: tc("pendingContent"), videoPause: th("videoPause"), videoPlay: th("videoPlay") }} />
    </section>
  );
}
