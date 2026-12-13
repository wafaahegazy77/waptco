import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ContactHero from "@/components/contact/ContactHero/ContactHero";
import EnquiryForm, { type EnquiryLabels } from "@/components/contact/EnquiryForm/EnquiryForm";
import EnquiryFormWithParams from "@/components/contact/EnquiryForm/EnquiryFormWithParams";
import { enquiryTypes } from "@/types/contact";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ContactPage.meta" });
  return pageMetadata({ locale, path: "contact", title: t("title"), description: t("description") });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("ContactPage.form");

  const labels: EnquiryLabels = {
    step1: t("step1"), step2: t("step2"), step3: t("step3"),
    types: Object.fromEntries(enquiryTypes.map((k) => [k, { title: t(`types.${k}.title`), body: t(`types.${k}.body`) }])) as EnquiryLabels["types"],
    typesLegend: t("typesLegend"),
    fullName: t("fullName"), organisation: t("organisation"), email: t("email"), emailHint: t("emailHint"), phone: t("phone"), phoneHint: t("phoneHint"), optional: t("optional"),
    location: t("location"), message: t("message"), messageHint: t("messageHint"),
    techTitle: t("techTitle"), techBody: t("techBody"), techField: t("techField"),
    privacyTitle: t("privacyTitle"), privacyBody: t("privacyBody"),
    submit: t("submit"), sending: t("sending"),
    summaryKicker: t("summaryKicker"), progress: t("progress"), nextTitle: t("nextTitle"), nextBody: t("nextBody"), contactTitle: t("contactTitle"), contactBody: t("contactBody"),
    urgentTitle: t("urgentTitle"), urgentBody: t("urgentBody"),
    errorRequired: t("errorRequired"), errorEmail: t("errorEmail"), errorSummary: t("errorSummary"), errorServer: t("errorServer"),
    successTitle: t("successTitle"), successBody: t("successBody"), demoNotice: t("demoNotice"), another: t("another"),
  };

  return (
    <>
      <ContactHero />
      <Suspense fallback={<EnquiryForm labels={labels} locale={locale} />}>
        <EnquiryFormWithParams labels={labels} locale={locale} />
      </Suspense>
    </>
  );
}
