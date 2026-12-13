import "./_TechCategories.scss";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import { TechGlyph } from "@/components/partners/techIcons";
import { richTags } from "@/lib/richTags";
import type { PartnersCopy, TechCategory } from "@/types/partners";

export default async function TechCategories({ categories, copy }: { categories: TechCategory[]; copy?: PartnersCopy["categories"] }) {
  const t = await getTranslations("PartnersPage.categories");
  return (
    <section className="techcat_section" aria-labelledby="techcat-title">
      <div className="container">
        <div className="row techcat_section__head">
          <div className="col-12 col-lg-6">
            <SectionTag>{copy?.tag ?? t("tag")}</SectionTag>
            <h2 id="techcat-title" className="techcat_section__title">
              {copy?.title ?? t.rich("title", richTags)}
            </h2>
          </div>
          <div className="col-12 col-lg-5">
            <p className="techcat_section__intro">{copy?.intro ?? t("intro")}</p>
          </div>
        </div>
        <ul className="techcat_section__grid">
          {categories.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i * 0.06}>
              <span className="techcat_section__icon" aria-hidden="true">
                <TechGlyph icon={c.icon} size={17} />
              </span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
