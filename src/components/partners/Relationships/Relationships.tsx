import "./_Relationships.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import Button from "@/components/ui/Button/Button";
import { GlobeIcon } from "@/components/ui/Icons/Icons";
import { richTags } from "@/lib/richTags";
import type { PartnersCopy } from "@/types/partners";

export default async function Relationships({ copy }: { copy?: PartnersCopy["relationships"] }) {
  const t = await getTranslations("PartnersPage.relationships");
  return (
    <section className="rel_section" aria-labelledby="rel-title">
      <div className="container">
        <Reveal className="rel_section__card">
          <div className="rel_section__media" data-reveal="media">
            <Image src="/images/partners/technology-relationships.webp" alt={t("imageAlt")} width={1100} height={891} sizes="(min-width: 992px) 560px, 100vw" loading="lazy" />
            <span className="rel_section__chip">
              <GlobeIcon size={13} />
              {copy?.chip ?? t("chip")}
            </span>
          </div>
          <div className="rel_section__content">
            <p className="rel_section__kicker">{copy?.kicker ?? t("kicker")}</p>
            <h2 id="rel-title" className="rel_section__title">
              {copy?.title ?? t.rich("title", richTags)}
            </h2>
            <p className="rel_section__body">{copy?.body ?? t("body")}</p>
            <Button href={copy?.href ?? "#directory"} withArrow arrowIcon="down">
              {copy?.cta ?? t("cta")}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
