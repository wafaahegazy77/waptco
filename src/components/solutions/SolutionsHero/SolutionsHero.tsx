import "./_SolutionsHero.scss";
import { getTranslations } from "next-intl/server";
import PageIntro from "@/components/ui/PageIntro/PageIntro";
import IntroMotion from "@/components/animations/IntroMotion";
import { ArrowDown } from "@/components/ui/Icons/Icons";
import { richTags } from "@/lib/richTags";
import type { SolutionAnchor, SolutionsData } from "@/types/solutions";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function SolutionsHero({ anchors, content }: { anchors: SolutionAnchor[]; content?: SolutionsData["hero"] }) {
  const t = await getTranslations("SolutionsPage.hero");
  const tc = await getTranslations("Common");
  const image = content?.image == null ? "/images/solutions/solutions-hero.webp" : content.image;

  return (
    <IntroMotion>
      <section className="solutions_hero page_hero_pad" aria-labelledby="page-title">
        <div className="solutions_hero__panel">
          {image && <picture>
            <source media="(max-width: 767.98px)" srcSet={image === "/images/solutions/solutions-hero.webp" ? "/images/solutions/solutions-hero-mobile.webp" : image} />
            {/* plain <img> inside <picture>: next/image `priority` would preload the 2400px desktop file on phones too */}
            <img className="solutions_hero__bg" src={image} alt="" width={2400} height={1256} fetchPriority="high" decoding="async" />
          </picture>}
          <div className="container solutions_hero__inner">
            <PageIntro
              tone="dark"
              crumbs={[{ label: tc("home"), href: "/" }, { label: t("crumb") }]}
              crumbsLabel={tc("breadcrumbLabel")}
              title={content?.title ?? t.rich("title", richTags)}
              lead={content?.lead ?? t("lead")}
            />
            <ul className="solutions_hero__anchors" data-intro-item>
              {anchors.map((a) => (
                <li key={a.id}>
                  <a href={a.href}>
                    <span className="solutions_hero__num">{a.number}</span>
                    <span className="solutions_hero__label"><EditorText>{a.title}</EditorText></span>
                    <ArrowDown size={16} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </IntroMotion>
  );
}
