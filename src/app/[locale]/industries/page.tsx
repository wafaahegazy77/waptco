import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getIndustriesData } from "@/lib/api/industries";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import IndustriesHero from "@/components/industries/IndustriesHero/IndustriesHero";
import Factors from "@/components/industries/Factors/Factors";
import Applications from "@/components/industries/Applications/Applications";
import Discovery from "@/components/industries/Discovery/Discovery";
import CapabilityList from "@/components/industries/CapabilityList/CapabilityList";
import CtaBanner from "@/components/shared/CtaBanner/CtaBanner";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "IndustriesPage.meta" });
  return pageMetadata({ locale, path: "industries", title: t("title"), description: t("description") });
}

export default async function IndustriesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getIndustriesData(locale);
  const t = await getTranslations("CtaBanner");

  return (
    <>
      <IndustriesHero cards={data.heroCards} />
      <Factors factors={data.factors} />
      <Applications items={data.applications} />
      <Discovery questions={data.questions} />
      <CapabilityList rows={data.capabilities} />
      <CtaBanner title={t.rich("title", richTags)} body={t("body")} cta={{ label: t("cta"), href: routes.contact }} />
    </>
  );
}
