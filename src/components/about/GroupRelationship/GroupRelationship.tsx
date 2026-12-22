import "./_GroupRelationship.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Reveal from "@/components/animations/Reveal";
import { richTags } from "@/lib/richTags";
import type { AboutPageCopy } from "@/types/about";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function GroupRelationship({ content }: { content?: AboutPageCopy["group"] }) {
  const t = await getTranslations("AboutPage.group");
  const tc = await getTranslations("Common");

  return (
    <section className="group_section" aria-labelledby="group-title">
      <div className="container">
        <div className="row group_section__row">
          <div className="col-12 col-lg-6">
            <SectionTag><EditorText>{content?.label ?? t("tag")}</EditorText></SectionTag>
            <h2 id="group-title" className="group_section__title">
              <EditorText>{content?.heading ?? t.rich("title", richTags)}</EditorText>
            </h2>
            <p className="group_section__body"><EditorText>{content?.paragraph ?? t("body")}</EditorText></p>
          </div>
          <div className="col-12 col-lg-5">
            <Reveal className="group_chart">
              <div className="group_chart__parent">
                {content?.image && (
                  <Image
                    src={content.image}
                    alt={t("groupName")}
                    width={360}
                    height={120}
                    sizes="180px"
                    loading="lazy"
                    unoptimized
                    style={{ display: "block", width: "min(180px, 100%)", maxHeight: 64, height: "auto", objectFit: "contain", margin: "0 auto 16px" }}
                  />
                )}
                <p>{t("groupLabel")}</p>
                <p className="group_chart__name">{t("groupName")}</p>
              </div>
              <span className="group_chart__line" aria-hidden="true" />
              <div className="group_chart__child">
                <Image src="/images/shared/logo/waptco-logo.webp" alt={tc("logoAlt")} width={390} height={111} sizes="210px" loading="lazy" />
                <p>{t("companyName")}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
      <p className="ui_watermark" aria-hidden="true" lang="en">
        TAMIMI ENERGY
      </p>
    </section>
  );
}
