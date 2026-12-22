import "./_AboutHero.scss";
import { getTranslations } from "next-intl/server";
import PageIntro from "@/components/ui/PageIntro/PageIntro";
import IntroMotion from "@/components/animations/IntroMotion";
import { richTags } from "@/lib/richTags";
import EditorText from "@/components/ui/EditorText/EditorText";
import type { AboutPageCopy, LabelValue } from "@/types/about";

export const aboutHeroImage = {
  src: "/images/about/about-hero-team.webp",
  srcMobile: "/images/about/about-hero-team-mobile.webp",
  width: 2400,
  height: 1070,
};

export default async function AboutHero({ facts, content }: { facts: LabelValue[]; content?: AboutPageCopy["hero"] }) {
  const t = await getTranslations("AboutPage.hero");
  const tc = await getTranslations("Common");

  return (
    <IntroMotion>
      <section className="about_hero" aria-labelledby="page-title">
        <div className="container page_hero_pad">
          <PageIntro
            crumbs={[{ label: tc("home"), href: "/" }, { label: t("crumb") }]}
            crumbsLabel={tc("breadcrumbLabel")}
            tag={content?.eyebrow ?? t("tag")}
            title={content?.heading ?? t.rich("title", richTags)}
          />
        </div>
        <div className="about_hero__visual">
          <div className="container about_hero__facts_wrap">
            <dl className="about_hero__facts" data-intro-media>
              {facts.map((f) => (
                <div key={f.id}>
                  <dt><EditorText>{f.label}</EditorText></dt>
                  <dd><EditorText>{f.value}</EditorText></dd>
                </div>
              ))}
            </dl>
          </div>
          {(content?.image == null || content.image) && (
            <picture className="about_hero__media">
              <source media="(max-width: 767.98px)" srcSet={content?.image ?? aboutHeroImage.srcMobile} />
              <img src={content?.image ?? aboutHeroImage.src} alt={t("imageAlt")} width={aboutHeroImage.width} height={aboutHeroImage.height} fetchPriority="high" decoding="async" />
            </picture>
          )}
        </div>
      </section>
    </IntroMotion>
  );
}
