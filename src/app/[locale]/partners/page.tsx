import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPartnersData } from "@/lib/api/partners";
import { richTags } from "@/lib/richTags";
import { routes } from "@/lib/routes";
import PartnersHero from "@/components/partners/PartnersHero/PartnersHero";
import Relationships from "@/components/partners/Relationships/Relationships";
import PartnerDirectory from "@/components/partners/PartnerDirectory/PartnerDirectory";
import TechCategories from "@/components/partners/TechCategories/TechCategories";
import ApprovedProfile from "@/components/partners/ApprovedProfile/ApprovedProfile";
import CtaBanner from "@/components/shared/CtaBanner/CtaBanner";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PartnersPage.meta" });
  return pageMetadata({ locale, path: "partners", title: t("title"), description: t("description") });
}

export default async function PartnersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getPartnersData(locale);
  const t = await getTranslations("CtaBanner");

  return (
    <>
      <PartnersHero nodes={data.nodes} />
      <Relationships />
      <PartnerDirectory entries={data.directory} />
      <TechCategories categories={data.categories} />
      <ApprovedProfile fields={data.profileFields} />
      <CtaBanner title={t.rich("title", richTags)} body={t("body")} cta={{ label: t("cta"), href: routes.contact }} />
    </>
  );
}
