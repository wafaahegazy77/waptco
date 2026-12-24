import "./_Relationships.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import Button from "@/components/ui/Button/Button";
import { GlobeIcon } from "@/components/ui/Icons/Icons";
import { richTags } from "@/lib/richTags";
import type { PartnersCopy } from "@/types/partners";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function Relationships({ copy }: { copy?: PartnersCopy["relationships"] }) {
  const t = await getTranslations("PartnersPage.relationships");
  return (
    <section className="rel_section" aria-labelledby="rel-title">
      <div className="container">
        <Reveal className="rel_section__card">
          <div className="rel_section__media" data-reveal="media">
            {(copy?.image == null || copy.image) && (
              <Image
                src={copy?.image ?? "/images/partners/technology-relationships.webp"}
                alt={copy?.chip ?? t("imageAlt")}
                width={1100}
                height={891}
                sizes="(min-width: 992px) 560px, 100vw"
                loading="lazy"
                unoptimized={Boolean(copy?.image)}
              />
            )}
            <span className="rel_section__chip">
              <GlobeIcon size={13} />
              <EditorText>{copy?.chip ?? t("chip")}</EditorText>
            </span>
          </div>
          <div className="rel_section__content">
            <p className="rel_section__kicker"><EditorText>{copy?.kicker ?? t("kicker")}</EditorText></p>
            <h2 id="rel-title" className="rel_section__title">
              <EditorText>{copy?.title ?? t.rich("title", richTags)}</EditorText>
            </h2>
            <p className="rel_section__body"><EditorText>{copy?.body ?? t("body")}</EditorText></p>
            <Button href={copy?.href ?? "#directory"} withArrow arrowIcon="down">
              <EditorText>{copy?.cta ?? t("cta")}</EditorText>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
