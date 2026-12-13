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
      <PartnersHero nodes={data.nodes} copy={data.copy?.hero} />
      <Relationships copy={data.copy?.relationships} />
      <PartnerDirectory entries={data.directory} copy={data.copy?.directory} />
      <TechCategories categories={data.categories} copy={data.copy?.categories} />
      <ApprovedProfile fields={data.profileFields} copy={data.copy?.profile} />
      <CtaBanner
        title={data.copy?.cta?.title ?? t.rich("title", richTags)}
        body={data.copy?.cta?.body ?? t("body")}
        cta={{ label: data.copy?.cta?.button ?? t("cta"), href: data.copy?.cta?.href ?? routes.contact }}
        image={data.copy?.cta?.image}
      />
    </>
  );
}
