import "./_About.scss";
import "./_DrawnLogoImage.scss";
import Image from "next/image";
import { getHomeSection } from "@/lib/api/homeCopy";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import Reveal from "@/components/animations/Reveal";
import { richTags } from "@/lib/richTags";
import type { ApproachStep } from "@/types/home";
import { aboutImage, discoverHref } from "./aboutData";
import DrawnLogoImage from "./DrawnLogoImage";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function About({ steps }: { steps: ApproachStep[] }) {
  const { t, image, href } = await getHomeSection("About");

  return (
    <section className="about_section" id="about" aria-labelledby="about-title">
      <div className="container">
        <div className="row about_section__row">
          <div className="col-12 col-lg-4">
            <div className="about_section__aside">
              <SectionTag><EditorText>{t("tag")}</EditorText></SectionTag>
              <h2 id="about-title" className="about_section__title">
                <EditorText>{t.rich("title", richTags)}</EditorText>
              </h2>
              <div className="about_section__mission">
                <h3><EditorText>{t("missionLabel")}</EditorText></h3>
                <p><EditorText>{t("missionBody")}</EditorText></p>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-8">
            <Reveal className="about_section__media">
              {/* The drawn-logo effect belongs to the bundled photo only */}
              {image === undefined ? (
                <DrawnLogoImage
                  clean={aboutImage.clean}
                  strokes={aboutImage.strokes}
                  alt={t("imageAlt")}
                  width={aboutImage.width}
                  height={aboutImage.height}
                  sizes="(min-width: 1200px) 786px, (min-width: 992px) 62vw, 100vw"
                />
              ) : image ? (
                <Image src={image} alt={t("imageAlt")} width={aboutImage.width} height={aboutImage.height} style={{ width: "100%", height: "auto" }} />
              ) : null}
            </Reveal>
            <p className="about_section__body"><EditorText>{t("body")}</EditorText></p>

            <ol className="about_section__steps" aria-label={t("stepsLabel")}>
              {steps.map((step, i) => (
                <Reveal as="li" key={step.id} delay={i * 0.08} className="about_step">
                  <span className="about_step__num" aria-hidden="true">
                    {step.numeral}
                  </span>
                  <div>
                    <h3 className="about_step__title"><EditorText>{step.title}</EditorText></h3>
                    <p className="about_step__body"><EditorText>{step.body}</EditorText></p>
                  </div>
                </Reveal>
              ))}
            </ol>

            <SmartLink href={href("button", discoverHref)} className="about_section__discover">
              <span><EditorText>{t("discover")}</EditorText></span>
              <span className="about_section__discover_icon">
                <ArrowRight />
              </span>
            </SmartLink>
          </div>
        </div>
      </div>
    </section>
  );
}
