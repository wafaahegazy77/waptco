import "server-only";
import { getApiClient } from "@/lib/api";

type Text = { en: string; ar: string };
type ContactResponse = {
  data: {
    sections: {
      key: string;
      external?: unknown;
      content: { defaultTypeSlug?: string | null };
      defaultTypeSlug?: string | null;
    }[];
  };
};

/** Enquiry types from the CMS. Returns null when the API is missing or fails. */
export async function getEnquiryTypes(locale: string) {
  const api = getApiClient();
  if (!api) return null;
  try {
    const { data } = await api.get<ContactResponse>("/api/v1/public/pages-home/contact");
    const form = data.data.sections.find((s) => s.key === "enquiryForm");
    const list = (form?.external ?? []) as { slug: string; name: Text; description: Text }[];
    if (!form || !list.length) return null;
    const pick = (t: Text) => (locale === "ar" ? t.ar || t.en : t.en);
    return {
      types: list.map((o) => ({ slug: o.slug, title: pick(o.name), body: pick(o.description) })),
      defaultType: form.defaultTypeSlug ?? form.content.defaultTypeSlug ?? list[0].slug,
    };
  } catch (err) {
    console.warn("[api/contact] using default enquiry types:", (err as Error).message);
    return null;
  }
}
