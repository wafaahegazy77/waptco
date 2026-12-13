import "./_Catalogue.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Button from "@/components/ui/Button/Button";
import Reveal from "@/components/animations/Reveal";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import type { SolutionsData } from "@/types/solutions";

export default async function Catalogue({ catalogue }: { catalogue: SolutionsData["catalogue"] }) {
  const t = await getTranslations("SolutionsPage.catalogue");

  return (
    <section className="catalogue_section" id="catalogue" aria-labelledby="catalogue-title">
      <div className="container">
        <div className="row catalogue_section__row">
          <div className="col-12 col-lg-4">
            <SectionTag>{t("tag")}</SectionTag>
            <h2 id="catalogue-title" className="catalogue_section__title">
              {t.rich("title", richTags)}
            </h2>
            <p className="catalogue_section__body">{t("body")}</p>
            <div className="catalogue_section__media" data-reveal="media">
              <Image src="/images/home/compliance/compliance-chemical.webp" alt={t("imageAlt")} width={900} height={986} sizes="(min-width: 992px) 442px, 100vw" loading="lazy" />
            </div>
            <Button href={routes.contactType("chemicals")} withArrow>
              {t("cta")}
            </Button>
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
                      <th scope="row">{r.category}</th>
                      <td data-label={t("colFamilies")}>{r.families}</td>
                      <td data-label={t("colAvailability")}>
                        <span className={`status_pill status_pill--${r.status}`}>{t(`status.${r.status}`)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="catalogue_table__foot">
                <p>{t("sdsNote")}</p>
                <p>{catalogue.updated}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
