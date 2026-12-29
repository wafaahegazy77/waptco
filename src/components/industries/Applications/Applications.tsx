import "./_Applications.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import { ArrowRight, CheckIcon, ClockIcon, DropIcon, GaugeIcon, GlobeIcon, InfinityIcon, LeafIcon, ShieldIcon, TargetIcon } from "@/components/ui/Icons/Icons";
import type { Application, IndustryCmsIcon } from "@/types/industries";
import EditorText from "@/components/ui/EditorText/EditorText";

const badgeIcons: Record<IndustryCmsIcon, typeof InfinityIcon> = {
  Target: TargetIcon,
  Loop: InfinityIcon,
  Check: CheckIcon,
  Clock: ClockIcon,
  Shield: ShieldIcon,
  Drop: DropIcon,
  Gauge: GaugeIcon,
  Leaf: LeafIcon,
};

function CmsIcon({ icon, fallback }: { icon?: IndustryCmsIcon | null; fallback?: typeof InfinityIcon }) {
  if (icon === null) return null;
  const Icon = icon ? badgeIcons[icon] : InfinityIcon;
  const VisibleIcon = icon ? Icon : fallback;
  return VisibleIcon ? <VisibleIcon size={16} /> : null;
}

/** The three application blocks (01 Industrial · 02 Potable · 03 Process), alternating sides. */
export default async function Applications({ items }: { items: Application[] }) {
  const t = await getTranslations("IndustriesPage.applications");
  return (
    <section className="apps_section" id="applications" aria-label={t("label")}>
      <div className="container">
        {items.map((a, i) => {
          const compactHighlights = a.highlightLayout === "metrics" || a.id === "potable";
          return (
          <Reveal as="article" key={a.id} className={`app_block ${i % 2 === 1 ? "app_block--reverse" : ""}`}>
            <div className="app_block__media" id={a.id} data-reveal="media">
              {a.image.src && <Image src={a.image.src} alt={a.image.alt} width={a.image.width} height={a.image.height} sizes="(min-width: 992px) 560px, 100vw" loading="lazy" />}
              {a.id !== "process" && a.chip && <span className="app_block__chip"><EditorText>{a.chip}</EditorText></span>}
              {a.id !== "industrial" && a.id !== "potable" && a.badge && (a.badge.title || a.badge.body) && (
                <div className="app_block__badge">
                  {a.badge.icon !== null && <span aria-hidden="true"><CmsIcon icon={a.badge.icon} fallback={InfinityIcon} /></span>}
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
              {a.links.length > 0 && <ul className="app_block__links">
                {a.links.map((l) => (
                  <li key={l.id}>
                    <span><EditorText>{l.label}</EditorText></span>
                    <span className="app_block__arrow" aria-hidden="true">
                      <ArrowRight size={11} />
                    </span>
                  </li>
                ))}
              </ul>}
              {!compactHighlights && a.highlight && (
                <p className="app_block__highlight">
                  {a.highlight.icon !== null && <span className="app_block__highlight_icon" aria-hidden="true"><CmsIcon icon={a.highlight.icon} fallback={GlobeIcon} /></span>}
                  <span className="app_block__highlight_text">
                    <strong><EditorText>{a.highlight.strong}</EditorText></strong>{" "}<span><EditorText>{a.highlight.rest}</EditorText></span>
                  </span>
                </p>
              )}
              {((compactHighlights && a.highlight) || (a.stats && a.stats.length > 0)) && (
                <dl className="app_block__stats">
                  {compactHighlights && a.highlight && (
                    <div>
                      <dt><EditorText>{a.highlight.rest}</EditorText></dt>
                      <dd><EditorText>{a.highlight.strong}</EditorText></dd>
                    </div>
                  )}
                  {a.stats?.map((s, metricIndex) => (
                    <div key={`${a.id}-metric-${metricIndex}`}>
                      <dt><EditorText>{s.label}</EditorText></dt>
                      <dd>
                        {!compactHighlights && s.icon && <CmsIcon icon={s.icon} />}
                        <EditorText>{s.value}</EditorText>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </Reveal>
          );
        })}
      </div>
    </section>
  );
}
