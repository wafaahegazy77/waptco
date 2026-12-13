import "./_ProcessFramework.scss";
import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import { CheckIcon } from "@/components/ui/Icons/Icons";
import { richTags } from "@/lib/richTags";
import type { SolutionsData } from "@/types/solutions";

export default async function ProcessFramework({ matrix, content }: { matrix: SolutionsData["matrix"]; content?: SolutionsData["framework"] }) {
  const t = await getTranslations("SolutionsPage.framework");

  return (
    <section className="framework_section" aria-labelledby="framework-title">
      <div className="container">
        <div className="row framework_section__row">
          <div className="col-12 col-lg-5">
            <SectionTag>{content?.label ?? t("tag")}</SectionTag>
            <h2 id="framework-title" className="framework_section__title">
              {content?.title ?? t.rich("title", richTags)}
            </h2>
            <p className="framework_section__body">{content?.paragraph ?? t("body")}</p>
          </div>
          <div className="col-12 col-lg-6">
            <div className="framework_card" data-reveal="matrix">
              <table>
                <caption className="visually_hidden">{t("caption")}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t("requirements")}</th>
                    {matrix.columns.map((c, ci) => (
                      <th scope="col" key={c.number} style={{ "--c": ci } as CSSProperties}>
                        <span>{c.number}</span>
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrix.rows.map((row, ri) => (
                    <tr key={row.id} style={{ "--r": ri } as CSSProperties}>
                      <th scope="row">{row.label}</th>
                      {row.cells.map((on, i) => (
                        <td key={i} style={{ "--c": i } as CSSProperties}>
                          <span className={`framework_card__mark ${on ? "is_on" : ""}`}>
                            {on && <CheckIcon size={12} />}
                            <span className="visually_hidden">{on ? t("yes") : t("no")}</span>
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="framework_card__note">{content?.summary ?? t("note")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
