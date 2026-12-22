import "./_Support.scss";
import { getTranslations } from "next-intl/server";
import SolutionBlock from "@/components/solutions/SolutionBlock/SolutionBlock";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import { routes } from "@/lib/routes";
import type { SupportStep } from "@/types/solutions";
import type { SolutionsData } from "@/types/solutions";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function Support({ steps, content }: { steps: SupportStep[]; content?: SolutionsData["support"]["content"] }) {
  const t = await getTranslations("SolutionsPage.support");
  const button = content?.buttons?.[0];
  const imageBadgeTitle = content?.badgeTitle;
  const imageBadgeSubtitle = content?.badgeConfigured ? content.badgeSubtitle : null;
  const hasImageBadge = Boolean(imageBadgeTitle || imageBadgeSubtitle);
  return (
    <SolutionBlock
      id="support"
      variant="tint"
      mediaSide="start"
      image={{ src: content?.image ?? "/images/solutions/support.webp", alt: t("imageAlt"), width: 1000, height: 1062 }}
      overlay={hasImageBadge ? (
        <span className="sol_chip_overlay">
          <span>
            <EditorText>{imageBadgeTitle}</EditorText>
            {imageBadgeSubtitle && <><br /><EditorText>{imageBadgeSubtitle}</EditorText></>}
          </span>
        </span>
      ) : null}
      index="03 / 03"
      kicker={content?.kicker ?? t("kicker")}
      title={content?.title ?? t("title")}
    >
      <p className="sol_block__text"><EditorText>{content?.body ?? t("body")}</EditorText></p>
      {content?.note && (
        <p className="sol_block__note">
          <strong>{t("noteLabel")}</strong> <EditorText>{content.note}</EditorText>
        </p>
      )}
      <ol className="support_steps">
        {steps.map((s, i) => (
          <li key={s.id}>
            <span aria-hidden="true">{i + 1}</span>
            <div>
              <h3><EditorText>{s.title}</EditorText></h3>
              <p><EditorText>{s.body}</EditorText></p>
            </div>
          </li>
        ))}
      </ol>
      {(!content?.buttons || (button && button.label !== "")) && (
        <SmartLink href={button?.href ?? routes.contactType("support")} className="sol_pill_btn sol_pill_btn--navy">
          <span><EditorText>{button?.label ?? t("cta")}</EditorText></span>
          <ArrowRight size={12} />
        </SmartLink>
      )}
    </SolutionBlock>
  );
}
