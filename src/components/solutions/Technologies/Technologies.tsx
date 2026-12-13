import "./_Technologies.scss";
import { getTranslations } from "next-intl/server";
import SolutionBlock from "@/components/solutions/SolutionBlock/SolutionBlock";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import { routes } from "@/lib/routes";

export default async function Technologies({ chips }: { chips: string[] }) {
  const t = await getTranslations("SolutionsPage.technologies");
  return (
    <SolutionBlock
      id="technologies"
      variant="light"
      mediaSide="start"
      image={{ src: "/images/solutions/technologies.webp", alt: t("imageAlt"), width: 1000, height: 894 }}
      overlay={<span className="sol_chip_overlay">{t("chip")}</span>}
      index="01 / 03"
      kicker={t("kicker")}
      title={t("title")}
    >
      <p className="sol_block__text">{t("body")}</p>
      <p className="tech_note">
        <strong>{t("noteLabel")}</strong> {t("note")}
      </p>
      <ul className="tech_chips" aria-label={t("chipsLabel")}>
        {chips.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <SmartLink href={routes.partners} className="sol_pill_btn sol_pill_btn--navy">
        <span>{t("cta")}</span>
        <ArrowRight size={12} />
      </SmartLink>
    </SolutionBlock>
  );
}
