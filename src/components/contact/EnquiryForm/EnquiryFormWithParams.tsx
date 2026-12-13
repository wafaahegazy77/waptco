"use client";

import { useSearchParams } from "next/navigation";
import EnquiryForm, { type EnquiryLabels } from "./EnquiryForm";
import type { ContactSettings, EnquiryOption } from "@/types/contact";

type Props = { labels: EnquiryLabels; locale: string; types: EnquiryOption[]; defaultType: string; settings?: ContactSettings };

/** Reads ?type=<slug> to pre-select the enquiry type (also matches "support" to "technical-support"). */
export default function EnquiryFormWithParams(props: Props) {
  const raw = useSearchParams().get("type");
  const match = raw ? (props.types.find((o) => o.slug === raw) ?? props.types.find((o) => o.slug.includes(raw))) : undefined;
  const initial = match?.slug ?? props.defaultType;
  return <EnquiryForm key={initial} {...props} initialType={initial} />;
}
