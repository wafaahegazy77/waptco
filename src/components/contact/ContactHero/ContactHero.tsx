import "./_ContactHero.scss";
import { getTranslations } from "next-intl/server";
import PageIntro from "@/components/ui/PageIntro/PageIntro";
import IntroMotion from "@/components/animations/IntroMotion";
import { richTags } from "@/lib/richTags";
import EditorText from "@/components/ui/EditorText/EditorText";
import type { ContactIntroCopy } from "@/types/contact";

export default async function ContactHero({ stepLabels, intro }: { stepLabels?: string[]; intro?: ContactIntroCopy }) {
  const t = await getTranslations("ContactPage.hero");
  const tc = await getTranslations("Common");
  const steps = stepLabels?.length === 3 ? stepLabels : [t("step1"), t("step2"), t("step3")];

  return (
    <IntroMotion>
      <section className="contact_hero" aria-labelledby="page-title">
        <div className="container page_hero_pad">
          <div className="row contact_hero__row">
            <div className="col-12 col-lg-7">
              <PageIntro
                crumbs={[{ label: tc("home"), href: "/" }, { label: t("crumb") }]}
                crumbsLabel={tc("breadcrumbLabel")}
                tag={t("tag")}
                title={intro?.title ?? t.rich("title", richTags)}
                lead={intro?.description ?? t("lead")}
              />
            </div>
            <div className="col-12 col-lg-4">
              <ol className="contact_hero__steps" aria-label={t("stepsLabel")} data-intro-media>
                {steps.map((s, i) => (
                  <li key={`contact-step-${i}`}>
                    <span aria-hidden="true">{i + 1}</span>
                    <EditorText>{s}</EditorText>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </IntroMotion>
  );
}
