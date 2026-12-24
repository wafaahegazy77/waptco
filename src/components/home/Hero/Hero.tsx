import "./_Hero.scss";
import { getHomeHero } from "@/lib/api/home";
import type { CSSProperties } from "react";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import Button from "@/components/ui/Button/Button";
import { richTags } from "@/lib/richTags";
import HeroMotion from "./HeroMotion";
import HeroSlider from "./HeroSlider";
import AmbientVideo from "@/components/ui/AmbientVideo/AmbientVideo";
import EditorText from "@/components/ui/EditorText/EditorText";
import { glassSlide, heroImage, heroLinks, heroVideo } from "./heroData";

const k = (i: number) => ({ "--k": i }) as CSSProperties;

export default async function Hero() {
  const t = await getTranslations("Hero");
  const ta = await getTranslations("About");
  const tw = await getTranslations("Why");
  const tn = await getTranslations("Navbar");
  const cms = await getHomeHero(await getLocale());
  const videoLabels = { pause: t("videoPause"), play: t("videoPlay") };

  // Slide 1 — the approved hero (unchanged content; still the page's LCP + only <h1>)
  const slideOne = (
    <>
      <div className="hero_section__media" data-hero-media>
        <picture>
          {(cms?.image == null || cms.image) && <>
            <source media="(max-width: 767.98px)" srcSet={cms?.image ?? heroImage.srcMobile} />
          <Image src={cms?.image ?? heroImage.src} alt={t("imageAlt")} width={heroImage.width} height={heroImage.height} fetchPriority="high" decoding="async" unoptimized />
          </>}
        </picture>
        {/* The bundled video would cover an image uploaded in the CMS */}
        {(!cms || cms.image == null) && <AmbientVideo desktop={heroVideo.desktop} mobile={heroVideo.mobile} labels={videoLabels} slot={0} className="hero_section__video" />}
        <span className="hero_section__fade" aria-hidden="true" />
      </div>
      <div className="container hero_section__inner">
        <div className="hero_section__content">
          <p className="hero_section__eyebrow" data-hero-item data-slide-item style={k(0)}>
            {cms ? (
              <span><EditorText>{cms.one.eyebrow}</EditorText></span>
            ) : (
              <>
                <span>{t("eyebrowA")}</span>
                <span aria-hidden="true">-</span>
                <span>{t("eyebrowB")}</span>
              </>
            )}
          </p>
          <h1 id="hero-title" className="hero_section__title" data-hero-item data-slide-item data-type="title" style={k(1)}>
            <EditorText>{cms ? cms.one.title : t.rich("title", richTags)}</EditorText>
          </h1>
          <div className="hero_section__lead" data-hero-item data-slide-item style={k(2)}>
            <p data-type="lead"><EditorText>{cms?.one.lead ?? t("lead")}</EditorText></p>
            <div className="hero_section__ctas">
              {cms?.one.primary.label !== "" && <Button href={cms?.one.primary.href ?? heroLinks.primary} withArrow><EditorText>{cms?.one.primary.label ?? t("primaryCta")}</EditorText></Button>}
              {cms?.one.secondary.label !== "" && <Button href={cms?.one.secondary.href ?? heroLinks.secondary} variant="outline"><EditorText>{cms?.one.secondary.label ?? t("secondaryCta")}</EditorText></Button>}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  // Slide 2 — "Glass Wave" background (GetLayers); copy reuses the approved Home "Why WAPTCO" strings until dedicated slide copy is supplied
  const slideTwo = (
    <>
      <div className="hero_section__media">
        <picture>
          <source media="(max-width: 767.98px)" srcSet={glassSlide.poster.srcMobile} />
          <img src={glassSlide.poster.src} alt="" width={glassSlide.poster.width} height={glassSlide.poster.height} loading="lazy" decoding="async" fetchPriority="low" />
        </picture>
        <AmbientVideo
          desktop={glassSlide.video.desktop}
          mobile={glassSlide.video.mobile}
          poster={{ desktop: glassSlide.poster.src, mobile: glassSlide.poster.srcMobile }}
          labels={videoLabels}
          slot={1}
          className="hero_section__video"
        />
        <span className="hero_section__fade" aria-hidden="true" />
      </div>
      <div className="container hero_section__inner">
        <div className="hero_section__content">
          <p className="hero_section__eyebrow" data-slide-item style={k(0)}>
            <span><EditorText>{cms?.two.eyebrow ?? tw("commitmentLabel")}</EditorText></span>
          </p>
          <h2 className="hero_section__title" data-slide-item data-type="title" style={k(1)}>
            <EditorText>{cms ? cms.two.title : tw.rich("title", richTags)}</EditorText>
          </h2>
          <div className="hero_section__lead" data-slide-item style={k(2)}>
            <p data-type="lead"><EditorText>{cms?.two.lead ?? tw("commitmentBody")}</EditorText></p>
            <div className="hero_section__ctas">
              {cms?.two.primary.label !== "" && <Button href={cms?.two.primary.href ?? glassSlide.links.primary} withArrow><EditorText>{cms?.two.primary.label ?? tn("cta")}</EditorText></Button>}
              {cms?.two.secondary.label !== "" && <Button href={cms?.two.secondary.href ?? glassSlide.links.secondary} variant="outline"><EditorText>{cms?.two.secondary.label ?? ta("discover")}</EditorText></Button>}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <HeroMotion>
      <section className="hero_section" id="top" aria-labelledby="hero-title">
        <HeroSlider
          slides={[
            { key: "water", content: slideOne },
            { key: "glass", className: "hero_slide--glass", content: slideTwo },
          ]}
          labels={{
            region: t("slider.region"),
            slide: t.raw("slider.slide"),
            goTo: t.raw("slider.goTo"),
            prev: t("slider.prev"),
            next: t("slider.next"),
            pause: t("slider.pause"),
            play: t("slider.play"),
          }}
        />
      </section>
    </HeroMotion>
  );
}
