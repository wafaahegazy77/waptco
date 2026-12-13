import "./_CapabilityList.scss";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import type { CapabilityRow, IndustriesCopy } from "@/types/industries";

export default async function CapabilityList({ rows, copy }: { rows: CapabilityRow[]; copy?: IndustriesCopy["capabilities"] }) {
  const t = await getTranslations("IndustriesPage.capabilities");
  return (
    <section className="caplist_section" aria-labelledby="caplist-title">
      <div className="container">
        <div className="row caplist_section__head">
          <div className="col-12 col-lg-6">
            <SectionTag>{copy?.tag ?? t("tag")}</SectionTag>
            <h2 id="caplist-title" className="caplist_section__title">
              {copy?.title ?? t.rich("title", richTags)}
            </h2>
          </div>
          <div className="col-12 col-lg-5">
            <p className="caplist_section__intro">{copy?.intro ?? t("intro")}</p>
          </div>
        </div>
        <ol className="caplist_section__list">
          {rows.map((r, i) => (
            <Reveal as="li" key={r.id} delay={i * 0.06}>
              <span className="caplist_section__num" aria-hidden="true">
                {r.number}
              </span>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
              <span className="caplist_section__tag" dir="ltr">
                {r.tag}
              </span>
              <SmartLink href={routes.solutions} className="caplist_section__arrow" ariaLabel={`${copy?.more ?? t("more")}: ${r.title}`}>
                <ArrowRight size={13} />
              </SmartLink>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
