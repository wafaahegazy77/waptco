import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ContactHero from "@/components/contact/ContactHero/ContactHero";
import EnquiryForm, { type EnquiryLabels } from "@/components/contact/EnquiryForm/EnquiryForm";
import EnquiryFormWithParams from "@/components/contact/EnquiryForm/EnquiryFormWithParams";
import { enquiryTypes } from "@/types/contact";
import { getContactPageData } from "@/lib/api/contact";

// Re-read the CMS every 60 seconds.
export const revalidate = 60;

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

  // Public form data and settings fall back to the reviewed local translations.
  const api = await getContactPageData(locale);
  const fallbackTypes = enquiryTypes.map((key) => ({ slug: key as string, title: t(`types.${key}.title`), body: t(`types.${key}.body`) }));
  const types = api?.types.length
    ? api.types.map((option) => {
        const slug = option.slug.toLowerCase();
        const fallbackKey = slug.includes("technolog")
          ? "technologies"
          : slug.includes("chemical")
            ? "chemicals"
            : slug.includes("support") || slug.includes("technical")
              ? "support"
              : slug.includes("general")
                ? "general"
                : null;
        const fallback = fallbackTypes.find((candidate) => candidate.slug === fallbackKey);
        return { ...option, body: option.body || fallback?.body || "" };
      })
    : fallbackTypes;
  const defaultType = api && types.some((option) => option.slug === api.defaultType)
    ? api.defaultType
    : types.find((option) => option.slug === "general")?.slug ?? types[0]?.slug ?? "general";

  const labels: EnquiryLabels = {
    step1: api?.steps[0] ?? t("step1"), step2: api?.steps[1] ?? t("step2"), step3: api?.steps[2] ?? t("step3"),
    typesLegend: api?.step1Question ?? t("typesLegend"),
    fullName: api?.fields.fullName?.label ?? t("fullName"),
    organisation: api?.fields.organisation?.label ?? t("organisation"),
    email: api?.fields.email?.label ?? t("email"),
    emailHint: api?.fields.email?.hint ?? t("emailHint"),
    phone: api?.fields.phone?.label ?? t("phone"),
    phoneHint: api?.fields.phone?.hint ?? t("phoneHint"),
    optional: t("optional"),
    location: api?.fields.location?.label ?? t("location"),
    message: api?.fields.message?.label ?? t("message"),
    messageHint: api?.fields.message?.hint ?? t("messageHint"),
    techTitle: t("techTitle"), techBody: t("techBody"), techField: api?.fields.technicalDetails?.label ?? t("techField"),
    privacyTitle: t("privacyTitle"),
    submit: api?.submitLabel ?? t("submit"), sending: t("sending"),
    summaryKicker: t("summaryKicker"), progress: t.raw("progress"),
    privacyBody: api?.privacyBody ?? t("privacyBody"),
    nextTitle: api?.sideNotes.nextTitle ?? t("nextTitle"), nextBody: api?.sideNotes.nextBody ?? t("nextBody"),
    contactTitle: t("contactTitle"), contactBody: t("contactBody"), businessHours: t("businessHours"), map: t("map"), reference: t("reference"),
    urgentTitle: api?.sideNotes.urgentTitle ?? t("urgentTitle"), urgentBody: api?.sideNotes.urgentBody ?? t("urgentBody"),
    errorRequired: t("errorRequired"), errorEmail: t("errorEmail"), errorSummary: t("errorSummary"), errorServer: t("errorServer"),
    successTitle: t("successTitle"), successBody: t("successBody"), another: t("another"),
  };

  return (
    <>
      <ContactHero stepLabels={api?.steps} intro={api?.intro} />
      <Suspense fallback={<EnquiryForm labels={labels} locale={locale} types={types} defaultType={defaultType} settings={api?.settings} />}>
        <EnquiryFormWithParams labels={labels} locale={locale} types={types} defaultType={defaultType} settings={api?.settings} />
      </Suspense>
    </>
  );
}
