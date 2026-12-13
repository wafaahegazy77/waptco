import "./_Overview.scss";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import type { AboutPageCopy, LabelValue } from "@/types/about";
import type { ReactNode } from "react";

const overviewTags = {
  strong: (c: ReactNode) => <strong>{c}</strong>,
  ink: (c: ReactNode) => <span className="is_ink">{c}</span>,
  muted: (c: ReactNode) => <span className="is_muted">{c}</span>,
};

export default async function Overview({ pillars, content }: { pillars: LabelValue[]; content?: AboutPageCopy["overview"] }) {
  const t = await getTranslations("AboutPage.overview");

  return (
    <section className="about_overview" aria-labelledby="overview-title">
      <div className="container">
        <div className="row about_overview__row">
          <div className="col-12 col-lg-3">
            <h2 id="overview-title" className="visually_hidden">
              {content?.heading ?? t("tag")}
            </h2>
            <SectionTag>{content?.heading ?? t("tag")}</SectionTag>
          </div>
          <div className="col-12 col-lg-9 col-xl-8">
            <Reveal>
              <p className="about_overview__lead">{content?.paragraph ?? t.rich("body", overviewTags)}</p>
            </Reveal>
            <dl className="about_overview__pillars">
              {pillars.map((p) => (
                <div key={p.id}>
                  <dt>{p.label}</dt>
                  <dd>{p.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
