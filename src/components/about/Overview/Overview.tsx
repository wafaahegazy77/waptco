import "./_Overview.scss";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import type { AboutPageCopy, LabelValue } from "@/types/about";
import type { ReactNode } from "react";
import EditorText from "@/components/ui/EditorText/EditorText";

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
            {!content?.title && (
              <h2 id="overview-title" className="visually_hidden">
                <EditorText>{content?.label || t("tag")}</EditorText>
              </h2>
            )}
            {(content?.label ?? t("tag")) && (
              <SectionTag><EditorText>{content?.label ?? t("tag")}</EditorText></SectionTag>
            )}
          </div>
          <div className="col-12 col-lg-9 col-xl-8">
            <Reveal>
              {content?.title && (
                <h2 id="overview-title" className="about_overview__lead about_overview__title"><EditorText>{content.title}</EditorText></h2>
              )}
              <p className="about_overview__lead"><EditorText>{content?.paragraph ?? t.rich("body", overviewTags)}</EditorText></p>
            </Reveal>
            <dl className="about_overview__pillars">
              {pillars.map((p) => (
                <div key={p.id}>
                  <dt><EditorText>{p.label}</EditorText></dt>
                  <dd><EditorText>{p.value}</EditorText></dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
