import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAboutData } from "@/lib/api/about";
import AboutHero from "@/components/about/AboutHero/AboutHero";
import Overview from "@/components/about/Overview/Overview";
import VisionMission from "@/components/about/VisionMission/VisionMission";
import AboutWhy from "@/components/about/WhyWaptco/WhyWaptco";
import GroupRelationship from "@/components/about/GroupRelationship/GroupRelationship";
import Contact from "@/components/home/Contact/Contact";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AboutPage.meta" });
  return pageMetadata({ locale, path: "about", title: t("title"), description: t("description") });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getAboutData(locale);

  return (
    <>
      <AboutHero facts={data.facts} />
      <Overview pillars={data.pillars} />
      <VisionMission />
      <AboutWhy items={data.why} />
      <GroupRelationship />
      <Contact />
    </>
  );
}
