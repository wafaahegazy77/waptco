import "./_Factors.scss";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import type { Factor } from "@/types/industries";

export default async function Factors({ factors }: { factors: Factor[] }) {
  const t = await getTranslations("IndustriesPage.factors");
  return (
    <section className="factors_section" aria-labelledby="factors-title">
      <div className="container">
        <h2 id="factors-title" className="factors_section__intro">
          {t("intro")}
        </h2>
        <ul className="factors_section__grid">
          {factors.map((f, i) => (
            <Reveal as="li" key={f.id} delay={i * 0.06}>
              <h3>
                <b>{f.strong}</b> {f.light}
              </h3>
              <p>{f.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
