import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getPublicSeoData } from "@/lib/api/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getResourcesData } from "@/lib/api/resources";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import ResourcesHero from "@/components/resources/ResourcesHero/ResourcesHero";
import ResourceLibrary from "@/components/resources/ResourceLibrary/ResourceLibrary";
import CtaBanner from "@/components/shared/CtaBanner/CtaBanner";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ResourcesPage.meta" });
  const seo = await getPublicSeoData("resources", locale);
  return pageMetadata({
    locale,
    path: "resources",
    title: seo?.title ?? t("title"),
    description: seo?.description ?? t("description"),
    image: seo?.image,
  });
}

export default async function ResourcesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getResourcesData(locale);
  const t = await getTranslations("CtaBanner");

  return (
    <>
      <ResourcesHero copy={data.copy?.hero} />
      <ResourceLibrary data={data} copy={data.copy} />
      <CtaBanner
        title={data.copy?.cta?.title ?? t.rich("title", richTags)}
        body={data.copy?.cta?.body ?? t("body")}
        cta={{ label: data.copy?.cta?.button ?? t("cta"), href: data.copy?.cta?.href ?? routes.contact }}
        image={data.copy?.cta?.image}
      />
    </>
  );
}
