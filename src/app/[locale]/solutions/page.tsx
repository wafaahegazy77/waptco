import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSolutionsData } from "@/lib/api/solutions";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import SolutionsHero from "@/components/solutions/SolutionsHero/SolutionsHero";
import ProcessFramework from "@/components/solutions/ProcessFramework/ProcessFramework";
import Technologies from "@/components/solutions/Technologies/Technologies";
import Chemicals from "@/components/solutions/Chemicals/Chemicals";
import Support from "@/components/solutions/Support/Support";
import Catalogue from "@/components/solutions/Catalogue/Catalogue";
import ContactSplit from "@/components/shared/ContactSplit/ContactSplit";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "SolutionsPage.meta" });
  return pageMetadata({ locale, path: "solutions", title: t("title"), description: t("description") });
}

export default async function SolutionsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getSolutionsData(locale);
  const t = await getTranslations("SolutionsPage.contact");

  return (
    <>
      <SolutionsHero anchors={data.anchors} />
      <ProcessFramework matrix={data.matrix} />
      <div className="sol_blocks_wrap">
        <Technologies chips={data.technologies.chips} />
        <Chemicals families={data.chemicals.families} />
        <Support steps={data.support.steps} />
      </div>
      <Catalogue catalogue={data.catalogue} />
      <ContactSplit
        id="solutions-contact"
        tag={t("tag")}
        title={t.rich("title", richTags)}
        body={t("body")}
        primary={{ label: t("primaryCta"), href: routes.contactType("technologies") }}
        secondary={{ label: t("secondaryCta"), href: routes.about }}
        imageAlt={t("imageAlt")}
      />
    </>
  );
}
