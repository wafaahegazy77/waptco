import "./_WhyWaptco.scss";
import { getHomeSection } from "@/lib/api/homeCopy";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import CountUp from "@/components/animations/CountUp";
import { richTags } from "@/lib/richTags";
import type { Stat, ValueCard } from "@/types/home";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function WhyWaptco({ stats, values }: { stats: Stat[]; values: ValueCard[] }) {
  const { t } = await getHomeSection("Why");

  return (
    <section className="why_section" aria-labelledby="why-title">
      <span className="why_section__glow" aria-hidden="true" />
      <div className="container">
        <div className="row why_section__row">
          <div className="col-12 col-lg-5">
            <SectionTag tone="dark"><EditorText>{t("tag")}</EditorText></SectionTag>
            <h2 id="why-title" className="why_section__title">
              <EditorText>{t.rich("title", richTags)}</EditorText>
            </h2>
            <div className="why_section__commitment" data-reveal="up">
              <h3><EditorText>{t("commitmentLabel")}</EditorText></h3>
              <p><EditorText>{t("commitmentBody")}</EditorText></p>
            </div>
            <dl className="why_section__stats" aria-label={t("statsLabel")} data-reveal="stagger">
              {stats.map((s) => (
                <div key={s.id} className="why_stat">
                  <dt><EditorText>{s.label}</EditorText></dt>
                  <dd>
                    <CountUp value={s.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="col-12 col-lg-6 why_section__cards_col">
            <ul className="why_section__cards">
              {values.map((v, i) => (
                <Reveal as="li" key={v.id} delay={i * 0.08} className="why_card">
                  <span className="why_card__num" aria-hidden="true">
                    {v.number}
                  </span>
                  <h3><EditorText>{v.title}</EditorText></h3>
                  <p><EditorText>{v.body}</EditorText></p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
