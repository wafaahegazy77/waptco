import "./_Catalogue.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Button from "@/components/ui/Button/Button";
import Reveal from "@/components/animations/Reveal";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import type { SolutionsData } from "@/types/solutions";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function Catalogue({ catalogue }: { catalogue: SolutionsData["catalogue"] }) {
  const t = await getTranslations("SolutionsPage.catalogue");

  return (
    <section className="catalogue_section" id="catalogue" aria-labelledby="catalogue-title">
      <div className="container">
        <div className="row catalogue_section__row">
          <div className="col-12 col-lg-4">
            <SectionTag><EditorText>{catalogue.content.label ?? t("tag")}</EditorText></SectionTag>
            <h2 id="catalogue-title" className="catalogue_section__title">
              <EditorText>{catalogue.content.title ?? t.rich("title", richTags)}</EditorText>
            </h2>
            <p className="catalogue_section__body"><EditorText>{catalogue.content.note ?? t("body")}</EditorText></p>
            <div className="catalogue_section__media" data-reveal="media">
              {(catalogue.content.image === null || catalogue.content.image) && <Image src={catalogue.content.image ?? "/images/home/compliance/compliance-chemical.webp"} alt={t("imageAlt")} width={900} height={986} sizes="(min-width: 992px) 442px, 100vw" loading="lazy" unoptimized />}
            </div>
            {catalogue.content.button.label !== "" && <Button href={catalogue.content.button.href ?? routes.contactType("chemicals")} withArrow><EditorText>{catalogue.content.button.label ?? t("cta")}</EditorText></Button>}
          </div>
          <div className="col-12 col-lg-7">
            <Reveal className="catalogue_table">
              <table>
                <caption className="visually_hidden">{t("caption")}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t("colCategory")}</th>
                    <th scope="col">{t("colFamilies")}</th>
                    <th scope="col">{t("colAvailability")}</th>
                  </tr>
                </thead>
                <tbody>
                  {catalogue.rows.map((r) => (
                    <tr key={r.id}>
                      <th scope="row"><EditorText>{r.category}</EditorText></th>
                      <td data-label={t("colFamilies")}><EditorText>{r.families}</EditorText></td>
                      <td data-label={t("colAvailability")}>
                        <span className={`status_pill status_pill--${r.status}`}><EditorText>{r.statusLabel ?? t(`status.${r.status}`)}</EditorText></span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="catalogue_table__foot">
                <p><EditorText>{catalogue.content.footnote ?? t("sdsNote")}</EditorText></p>
                {catalogue.updated && <p>{t("updated")} <EditorText>{catalogue.updated}</EditorText></p>}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
