import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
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
  return pageMetadata({ locale, path: "resources", title: t("title"), description: t("description") });
}

export default async function ResourcesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getResourcesData(locale);
  const t = await getTranslations("CtaBanner");

  return (
    <>
      <ResourcesHero />
      <ResourceLibrary data={data} />
      <CtaBanner title={t.rich("title", richTags)} body={t("body")} cta={{ label: t("cta"), href: routes.contact }} />
    </>
  );
}
