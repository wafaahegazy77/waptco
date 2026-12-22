import "./_Applications.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import { ArrowRight, GlobeIcon, InfinityIcon } from "@/components/ui/Icons/Icons";
import type { Application } from "@/types/industries";
import EditorText from "@/components/ui/EditorText/EditorText";

/** The three application blocks (01 Industrial · 02 Potable · 03 Process), alternating sides. */
export default async function Applications({ items }: { items: Application[] }) {
  const t = await getTranslations("IndustriesPage.applications");
  return (
    <section className="apps_section" id="applications" aria-label={t("label")}>
      <div className="container">
        {items.map((a, i) => (
          <Reveal as="article" key={a.id} className={`app_block ${i % 2 === 1 ? "app_block--reverse" : ""}`}>
            <div className="app_block__media" id={a.id} data-reveal="media">
              {a.image.src && <Image src={a.image.src} alt={a.image.alt} width={a.image.width} height={a.image.height} sizes="(min-width: 992px) 560px, 100vw" loading="lazy" />}
              {a.chip && <span className="app_block__chip"><EditorText>{a.chip}</EditorText></span>}
              {a.badge && (a.badge.title || a.badge.body) && (
                <div className="app_block__badge">
                  <span aria-hidden="true">
                    <InfinityIcon size={16} />
                  </span>
                  <div>
                    {a.badge.title && <p><EditorText>{a.badge.title}</EditorText></p>}
                    {a.badge.body && <p><EditorText>{a.badge.body}</EditorText></p>}
                  </div>
                </div>
              )}
            </div>
            <div className="app_block__card">
              <p className="app_block__index">{a.index}</p>
              <h2 className="app_block__title">
                <b><EditorText>{a.strong}</EditorText></b> <EditorText>{a.light}</EditorText>
              </h2>
              <p className="app_block__body"><EditorText>{a.body}</EditorText></p>
              <ul className="app_block__links">
                {a.links.map((l) => (
                  <li key={l.id}>
                    <span><EditorText>{l.label}</EditorText></span>
                    <span className="app_block__arrow" aria-hidden="true">
                      <ArrowRight size={11} />
                    </span>
                  </li>
                ))}
              </ul>
              {a.highlight && (
                <p className="app_block__highlight">
                  <span aria-hidden="true">
                    <GlobeIcon size={12} />
                  </span>
                  <span>
                    <strong><EditorText>{a.highlight.strong}</EditorText></strong> <EditorText>{a.highlight.rest}</EditorText>
                  </span>
                </p>
              )}
              {a.stats && (
                <dl className="app_block__stats">
                  {a.stats.map((s) => (
                    <div key={s.value}>
                      <dt><EditorText>{s.label}</EditorText></dt>
                      <dd><EditorText>{s.value}</EditorText></dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
