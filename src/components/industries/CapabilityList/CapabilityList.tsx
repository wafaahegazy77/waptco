import "./_CapabilityList.scss";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import type { CapabilityRow, IndustriesCopy } from "@/types/industries";
import EditorText from "@/components/ui/EditorText/EditorText";
import { normalizeEditorText } from "@/lib/api/normalize";

export default async function CapabilityList({ rows, copy }: { rows: CapabilityRow[]; copy?: IndustriesCopy["capabilities"] }) {
  const t = await getTranslations("IndustriesPage.capabilities");
  return (
    <section className="caplist_section" aria-labelledby="caplist-title">
      <div className="container">
        <div className="row caplist_section__head">
          <div className="col-12 col-lg-6">
            <SectionTag><EditorText>{copy?.tag ?? t("tag")}</EditorText></SectionTag>
            <h2 id="caplist-title" className="caplist_section__title">
              <EditorText>{copy?.title ?? t.rich("title", richTags)}</EditorText>
            </h2>
          </div>
          <div className="col-12 col-lg-5">
            <p className="caplist_section__intro"><EditorText>{copy?.intro ?? t("intro")}</EditorText></p>
          </div>
        </div>
        <ol className="caplist_section__list">
          {rows.map((r, i) => (
            <Reveal as="li" key={r.id} delay={i * 0.06}>
              <span className="caplist_section__num" aria-hidden="true">
                {r.number}
              </span>
              <h3><EditorText>{r.title}</EditorText></h3>
              <p><EditorText>{r.body}</EditorText></p>
              {r.tag && <span className="caplist_section__tag" dir="ltr">
                <EditorText>{r.tag}</EditorText>
              </span>}
              <SmartLink href={routes.solutions} className="caplist_section__arrow" ariaLabel={`${normalizeEditorText(copy?.more ?? t("more"))}: ${normalizeEditorText(r.title)}`}>
                <ArrowRight size={13} />
              </SmartLink>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
