import "./_Applications.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import { ArrowRight, GlobeIcon, InfinityIcon } from "@/components/ui/Icons/Icons";
import type { Application } from "@/types/industries";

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
              {a.chip && <span className="app_block__chip">{a.chip}</span>}
              {a.badge && (
                <div className="app_block__badge">
                  <span aria-hidden="true">
                    <InfinityIcon size={16} />
                  </span>
                  <div>
                    <p>{a.badge.title}</p>
                    <p>{a.badge.body}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="app_block__card">
              <p className="app_block__index">{a.index}</p>
              <h2 className="app_block__title">
                <b>{a.strong}</b> {a.light}
              </h2>
              <p className="app_block__body">{a.body}</p>
              <ul className="app_block__links">
                {a.links.map((l) => (
                  <li key={l.id}>
                    <span>{l.label}</span>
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
                    <strong>{a.highlight.strong}</strong> {a.highlight.rest}
                  </span>
                </p>
              )}
              {a.stats && (
                <dl className="app_block__stats">
                  {a.stats.map((s) => (
                    <div key={s.value}>
                      <dt>{s.label}</dt>
                      <dd>{s.value}</dd>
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
