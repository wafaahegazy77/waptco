import "./_Support.scss";
import { getTranslations } from "next-intl/server";
import SolutionBlock from "@/components/solutions/SolutionBlock/SolutionBlock";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import { routes } from "@/lib/routes";
import type { SupportStep } from "@/types/solutions";

export default async function Support({ steps }: { steps: SupportStep[] }) {
  const t = await getTranslations("SolutionsPage.support");
  return (
    <SolutionBlock
      id="support"
      variant="tint"
      mediaSide="start"
      image={{ src: "/images/solutions/support.webp", alt: t("imageAlt"), width: 1000, height: 1062 }}
      index="03 / 03"
      kicker={t("kicker")}
      title={t("title")}
    >
      <p className="sol_block__text">{t("body")}</p>
      <ol className="support_steps">
        {steps.map((s, i) => (
          <li key={s.id}>
            <span aria-hidden="true">{i + 1}</span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <SmartLink href={routes.contactType("support")} className="sol_pill_btn sol_pill_btn--navy">
        <span>{t("cta")}</span>
        <ArrowRight size={12} />
      </SmartLink>
    </SolutionBlock>
  );
}
