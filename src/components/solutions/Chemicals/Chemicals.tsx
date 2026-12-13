import "./_Chemicals.scss";
import { getTranslations } from "next-intl/server";
import SolutionBlock from "@/components/solutions/SolutionBlock/SolutionBlock";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { PlusIcon } from "@/components/ui/Icons/Icons";
import { routes } from "@/lib/routes";
import type { ChemicalFamily } from "@/types/solutions";
import type { ReactNode } from "react";

export default async function Chemicals({ families }: { families: ChemicalFamily[] }) {
  const t = await getTranslations("SolutionsPage.chemicals");
  return (
    <SolutionBlock
      id="chemicals"
      variant="dark"
      mediaSide="end"
      image={{ src: "/images/solutions/chemicals.webp", alt: t("imageAlt"), width: 1000, height: 978 }}
      overlay={
        <div className="chem_spec">
          <div>
            <p className="chem_spec__title">{t("specTitle")}</p>
            <p className="chem_spec__body">{t("specBody")}</p>
          </div>
          <span className="chem_spec__icon" aria-hidden="true">
            <PlusIcon size={11} />
          </span>
        </div>
      }
      index="02 / 03"
      kicker={t("kicker")}
      title={t.rich("title", { em: (c: ReactNode) => <em>{c}</em> })}
    >
      <p className="sol_block__text">{t("body")}</p>
      <ul className="chem_families">
        {families.map((f) => (
          <li key={f.id}>
            <p>{f.title}</p>
            <span>{f.meta}</span>
          </li>
        ))}
      </ul>
      <div className="sol_actions">
        <SmartLink href={routes.solutionsCatalogue} className="sol_pill_btn sol_pill_btn--white">
          {t("ctaPrimary")}
        </SmartLink>
        <SmartLink href={routes.resourcesLibrary} className="sol_pill_btn sol_pill_btn--ghost">
          {t("ctaSecondary")}
        </SmartLink>
      </div>
    </SolutionBlock>
  );
}
