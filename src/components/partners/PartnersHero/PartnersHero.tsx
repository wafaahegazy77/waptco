import "./_PartnersHero.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import PageIntro from "@/components/ui/PageIntro/PageIntro";
import IntroMotion from "@/components/animations/IntroMotion";
import CompanyMark from "@/components/partners/CompanyMark/CompanyMark";
import { richTags } from "@/lib/richTags";
import type { PartnerNode, PartnersCopy } from "@/types/partners";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function PartnersHero({ nodes, copy }: { nodes: PartnerNode[]; copy?: PartnersCopy["hero"] }) {
  const t = await getTranslations("PartnersPage.hero");
  const tc = await getTranslations("Common");

  return (
    <IntroMotion>
      <section className="partners_hero" aria-labelledby="page-title">
        <div className="container page_hero_pad">
          <div className="row partners_hero__row">
            <div className="col-12 col-lg-6">
              <PageIntro crumbs={[{ label: tc("home"), href: "/" }, { label: t("crumb") }]} crumbsLabel={tc("breadcrumbLabel")} tag={copy?.tag ?? t("tag")} title={copy?.title ?? t.rich("title", richTags)} lead={copy?.lead ?? t("lead")} />
            </div>
            <div className="col-12 col-lg-6">
              <figure className={`partner_net partner_net--n${nodes.length}`} aria-label={t("diagramLabel")}>
                <svg className="partner_net__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d={nodes.length === 3 ? "M22 20 50 42M78 20 50 42M50 76 50 42" : "M22 22 50 50M78 22 50 50M22 78 50 50M78 78 50 50"} />
                </svg>
                <div className="partner_net__center" data-intro-media>
                  <Image src="/images/shared/logo/waptco-logo.webp" alt={tc("logoAlt")} width={390} height={111} sizes="110px" priority />
                </div>
                <ul>
                  {nodes.map((n, i) => (
                    <li key={n.id} className={`partner_net__node partner_net__node--${i + 1}`} data-intro-media>
                      <span className="partner_net__tile">
                        <span className="partner_net__glyph">
                          <CompanyMark mark={n.mark} logo={n.logo} alt={n.mark} />
                        </span>
                      </span>
                      <span className="partner_net__label"><EditorText>{n.label}</EditorText></span>
                    </li>
                  ))}
                </ul>
              </figure>
            </div>
          </div>
        </div>
      </section>
    </IntroMotion>
  );
}
