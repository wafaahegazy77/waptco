"use client";

import { useSearchParams } from "next/navigation";
import EnquiryForm, { type EnquiryLabels } from "./EnquiryForm";
import { enquiryTypes, type EnquiryType } from "@/types/contact";

/** Reads ?type=technologies|chemicals|support|general to pre-select the enquiry type. */
export default function EnquiryFormWithParams({ labels, locale }: { labels: EnquiryLabels; locale: string }) {
  const sp = useSearchParams();
  const raw = sp.get("type");
  const initial: EnquiryType = enquiryTypes.includes(raw as EnquiryType) ? (raw as EnquiryType) : "general";
  return <EnquiryForm key={initial} labels={labels} locale={locale} initialType={initial} />;
}
