import "./_AboutWhy.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import { ChatIcon, FlaskIcon, GlobeIcon } from "@/components/ui/Icons/Icons";
import { richTags } from "@/lib/richTags";
import type { IconKey, WhyItem } from "@/types/about";
import type { AboutPageCopy } from "@/types/about";
import EditorText from "@/components/ui/EditorText/EditorText";

const icons: Record<IconKey, typeof GlobeIcon> = { globe: GlobeIcon, chat: ChatIcon, flask: FlaskIcon };

export default async function AboutWhy({ items, content }: { items: WhyItem[]; content?: AboutPageCopy["whySection"] }) {
  const t = await getTranslations("AboutPage.why");

  return (
    <section className="about_why" aria-labelledby="about-why-title">
      <div className="container">
        <div className="row about_why__row">
          <div className="col-12 col-lg-5 about_why__visual" data-reveal="up">
            {(content?.image == null || content.image) && <Image src={content?.image ?? "/images/about/why-waptco-mark.webp"} alt="" width={1100} height={756} sizes="(min-width: 992px) 460px, 80vw" loading="lazy" unoptimized />}
          </div>
          <div className="col-12 col-lg-6">
            <SectionTag><EditorText>{content?.label ?? t("tag")}</EditorText></SectionTag>
            <h2 id="about-why-title" className="about_why__title">
              <EditorText>{content?.heading ?? t.rich("title", richTags)}</EditorText>
            </h2>
            <ul className="about_why__list">
              {items.map((item, i) => {
                const Icon = icons[item.icon];
                return (
                  <Reveal as="li" key={item.id} delay={i * 0.08} className="about_why__card">
                    <span className="about_why__icon">
                      <Icon size={15} />
                    </span>
                    <div>
                      <h3><EditorText>{item.title}</EditorText></h3>
                      <p><EditorText>{item.body}</EditorText></p>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
