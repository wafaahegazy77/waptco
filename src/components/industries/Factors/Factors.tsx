import "./_Factors.scss";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import type { Factor, IndustriesCopy } from "@/types/industries";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function Factors({ factors, copy }: { factors: Factor[]; copy?: IndustriesCopy["factors"] }) {
  const t = await getTranslations("IndustriesPage.factors");
  return (
    <section className="factors_section" aria-labelledby="factors-title">
      <div className="container">
        <h2 id="factors-title" className="factors_section__intro">
          <EditorText>{copy?.heading ?? t("intro")}</EditorText>
        </h2>
        <ul className="factors_section__grid">
          {factors.map((f, i) => (
            <Reveal as="li" key={f.id} delay={i * 0.06}>
              <h3>
                <b><EditorText>{f.strong}</EditorText></b> <EditorText>{f.light}</EditorText>
              </h3>
              <p><EditorText>{f.body}</EditorText></p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
