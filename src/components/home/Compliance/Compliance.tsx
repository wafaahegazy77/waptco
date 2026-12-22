import "./_Compliance.scss";
import type { CSSProperties } from "react";
import Image from "next/image";
import { getHomeSection } from "@/lib/api/homeCopy";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Button from "@/components/ui/Button/Button";
import { richTags } from "@/lib/richTags";
import type { ComplianceItem } from "@/types/home";
import ComplianceAccordion from "./ComplianceAccordion";
import { complianceImage, documentationHref } from "./complianceData";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function Compliance({ items }: { items: ComplianceItem[] }) {
  const { t, href } = await getHomeSection("Compliance");

  return (
    <section className="compliance_section" aria-labelledby="compliance-title">
      <div className="container">
        <div className="row compliance_section__row">
          <div className="col-12 col-lg-5">
            <SectionTag><EditorText>{t("tag")}</EditorText></SectionTag>
            <h2 id="compliance-title" className="compliance_section__title">
              <EditorText>{t.rich("title", richTags)}</EditorText>
            </h2>
            <p className="compliance_section__body"><EditorText>{t("body")}</EditorText></p>
            <div className="compliance_section__media" data-reveal="media">
              <Image src={complianceImage.src} alt={t("imageAlt")} width={complianceImage.width} height={complianceImage.height} sizes="(min-width: 992px) 442px, 100vw" loading="lazy" />
            </div>
            <div data-reveal="up" style={{ "--d": "0.2s" } as CSSProperties}>
              <Button href={href("button", documentationHref)} withArrow className="compliance_section__cta">
                <EditorText>{t("cta")}</EditorText>
              </Button>
            </div>
          </div>
          <div className="col-12 col-lg-7 col-xl-6">
            <ComplianceAccordion items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
