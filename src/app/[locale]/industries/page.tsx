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
      <IndustriesHero cards={data.heroCards} copy={data.copy?.hero} />
      <Factors factors={data.factors} copy={data.copy?.factors} />
      <Applications items={data.applications} />
      <Discovery questions={data.questions} copy={data.copy?.discovery} />
      <CapabilityList rows={data.capabilities} copy={data.copy?.capabilities} />
      <CtaBanner
        title={data.copy?.cta?.title ?? t.rich("title", richTags)}
        body={data.copy?.cta?.body ?? t("body")}
        cta={{ label: data.copy?.cta?.button ?? t("cta"), href: data.copy?.cta?.href ?? routes.contact }}
        image={data.copy?.cta?.image}
      />
    </>
  );
}
