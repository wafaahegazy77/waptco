import "./_Technologies.scss";
import { getTranslations } from "next-intl/server";
import SolutionBlock from "@/components/solutions/SolutionBlock/SolutionBlock";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import { routes } from "@/lib/routes";
import type { SolutionsData } from "@/types/solutions";

export default async function Technologies({ chips, content }: { chips: string[]; content?: SolutionsData["technologies"]["content"] }) {
  const t = await getTranslations("SolutionsPage.technologies");
  const note = content?.note === undefined ? t("note") : content.note;
  const button = content?.buttons?.[0];
  const imageBadgeTitle = content?.badgeConfigured ? content.badgeTitle : content?.badgeTitle ?? t("chip");
  const imageBadgeSubtitle = content?.badgeConfigured ? content.badgeSubtitle : null;
  const hasImageBadge = Boolean(imageBadgeTitle || imageBadgeSubtitle);
  return (
    <SolutionBlock
      id="technologies"
      variant="light"
      mediaSide="start"
      image={{ src: content?.image ?? "/images/solutions/technologies.webp", alt: t("imageAlt"), width: 1000, height: 894 }}
      overlay={hasImageBadge ? (
        <span className="sol_chip_overlay">
          <span>
            {imageBadgeTitle}
            {imageBadgeSubtitle && <><br />{imageBadgeSubtitle}</>}
          </span>
        </span>
      ) : null}
      index="01 / 03"
      kicker={content?.kicker ?? t("kicker")}
      title={content?.title ?? t("title")}
    >
      <p className="sol_block__text">{content?.body ?? t("body")}</p>
      {note && (
        <p className="sol_block__note">
          <strong>{t("noteLabel")}</strong> {note}
        </p>
      )}
      <ul className="tech_chips" aria-label={t("chipsLabel")}>
        {chips.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      {(!content?.buttons || (button && button.label !== "")) && (
        <SmartLink href={button?.href ?? routes.partners} className="sol_pill_btn sol_pill_btn--navy">
          <span>{button?.label ?? t("cta")}</span>
          <ArrowRight size={12} />
        </SmartLink>
      )}
    </SolutionBlock>
  );
}
