import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/seo";
import { getPublicSeoData } from "@/lib/api/seo";
import { getHomeData } from "@/lib/api/home";
import Hero from "@/components/home/Hero/Hero";
import Marquee from "@/components/home/Marquee/Marquee";
import About from "@/components/home/About/About";
import Capabilities from "@/components/home/Capabilities/Capabilities";
import WhyWaptco from "@/components/home/WhyWaptco/WhyWaptco";
import Industries from "@/components/home/Industries/Industries";
import Compliance from "@/components/home/Compliance/Compliance";
import Ecosystem from "@/components/home/Ecosystem/Ecosystem";
import Contact from "@/components/home/Contact/Contact";

// Re-read the CMS at most every 5 minutes.
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });
  const seo = await getPublicSeoData("home", locale);
  return pageMetadata({
    locale,
    path: "",
    title: seo?.title ?? t("title"),
    description: seo?.description ?? t("description"),
    image: seo?.image,
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getHomeData(locale);

  return (
    <>
      <Hero />
      <Marquee items={data.marquee} />
      <About steps={data.approach} />
      <Capabilities cards={data.capabilities} />
      <WhyWaptco stats={data.stats} values={data.values} />
      <Industries tabs={data.industries} defaultId={data.defaultIndustryId} />
      <Compliance items={data.compliance} />
      <Ecosystem cards={data.ecosystem} />
      <Contact />
    </>
  );
}
