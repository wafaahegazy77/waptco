import "./_Discovery.scss";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import type { IndustriesCopy, Question } from "@/types/industries";
import EditorText from "@/components/ui/EditorText/EditorText";
import { normalizeEditorText } from "@/lib/api/normalize";

export default async function Discovery({ questions, copy }: { questions: Question[]; copy?: IndustriesCopy["discovery"] }) {
  const t = await getTranslations("IndustriesPage.discovery");
  return (
    <section className="discovery_section" aria-labelledby="discovery-title">
      <div className="container">
        <div className="row discovery_section__row">
          <div className="col-12 col-lg-5">
            <SectionTag><EditorText>{copy?.tag ?? t("tag")}</EditorText></SectionTag>
            <h2 id="discovery-title" className="discovery_section__title">
              <EditorText>{copy?.title ?? t.rich("title", richTags)}</EditorText>
            </h2>
            <p className="discovery_section__body"><EditorText>{copy?.body ?? t("body")}</EditorText></p>
          </div>
          <div className="col-12 col-lg-7">
            <ul className="discovery_section__grid">
              {questions.map((q, i) => (
                <Reveal as="li" key={q.id} delay={i * 0.06} className={`q_card q_card--${i + 1}`}>
                  <div className="q_card__head">
                    <p><EditorText>{q.kicker}</EditorText></p>
                    <span aria-hidden="true">{q.number}</span>
                  </div>
                  <h3><EditorText>{q.question}</EditorText></h3>
                  <SmartLink href={routes.contact} className="q_card__link" ariaLabel={`${normalizeEditorText(copy?.action ?? t("explore"))}: ${normalizeEditorText(q.question)}`}>
                    <span><EditorText>{copy?.action ?? t("explore")}</EditorText></span>
                    <ArrowRight size={11} />
                  </SmartLink>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
