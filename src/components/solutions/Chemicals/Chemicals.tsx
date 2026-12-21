import "./_Chemicals.scss";
import { getTranslations } from "next-intl/server";
import SolutionBlock from "@/components/solutions/SolutionBlock/SolutionBlock";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { PlusIcon } from "@/components/ui/Icons/Icons";
import { routes } from "@/lib/routes";
import type { ChemicalFamily } from "@/types/solutions";
import type { ReactNode } from "react";
import type { SolutionsData } from "@/types/solutions";

export default async function Chemicals({ families, content }: { families: ChemicalFamily[]; content?: SolutionsData["chemicals"]["content"] }) {
  const t = await getTranslations("SolutionsPage.chemicals");
  const primary = content?.buttons?.[0];
  const secondary = content?.buttons?.[1];
  return (
    <SolutionBlock
      id="chemicals"
      variant="dark"
      mediaSide="end"
      image={{ src: content?.image ?? "/images/solutions/chemicals.webp", alt: t("imageAlt"), width: 1000, height: 978 }}
      overlay={
        <div className="chem_spec">
          <div>
            <p className="chem_spec__title">{content?.badgeTitle ?? t("specTitle")}</p>
            <p className="chem_spec__body">{content?.badgeSubtitle ?? t("specBody")}</p>
          </div>
          <span className="chem_spec__icon" aria-hidden="true">
            <PlusIcon size={11} />
          </span>
        </div>
      }
      index="02 / 03"
      kicker={content?.kicker ?? t("kicker")}
      title={content?.title ?? t.rich("title", { em: (c: ReactNode) => <em>{c}</em> })}
    >
      <p className="sol_block__text">{content?.body ?? t("body")}</p>
      {content?.note && (
        <p className="sol_block__note">
          <strong>{t("noteLabel")}</strong> {content.note}
        </p>
      )}
      <ul className="chem_families">
        {families.map((f) => (
          <li key={f.id}>
            <p>{f.title}</p>
            <span>{f.meta}</span>
          </li>
        ))}
      </ul>
      <div className="sol_actions">
        {(!content?.buttons || (primary && primary.label !== "")) && <SmartLink href={primary?.href ?? routes.solutionsCatalogue} className="sol_pill_btn sol_pill_btn--white">
          {primary?.label ?? t("ctaPrimary")}
        </SmartLink>}
        {(!content?.buttons || (secondary && secondary.label !== "")) && <SmartLink href={secondary?.href ?? routes.resourcesLibrary} className="sol_pill_btn sol_pill_btn--ghost">
          {secondary?.label ?? t("ctaSecondary")}
        </SmartLink>}
      </div>
    </SolutionBlock>
  );
}
