import { getTranslations } from "next-intl/server";
import ContactSplit from "@/components/shared/ContactSplit/ContactSplit";
import { richTags } from "@/lib/richTags";
import { contactLinks } from "./contactData";

/** Home contact CTA (also reused on About). Content from the `Contact` namespace. */
export default async function Contact({ id = "contact" }: { id?: string }) {
  const t = await getTranslations("Contact");
  return (
    <ContactSplit
      id={id}
      tag={t("tag")}
      title={t.rich("title", richTags)}
      body={t("body")}
      primary={{ label: t("primaryCta"), href: contactLinks.enquiry }}
      secondary={{ label: t("secondaryCta"), href: contactLinks.contact }}
      info={[
        { label: t("officeLabel"), lines: [t("officeLine1"), t("officeLine2")] },
        { label: t("hoursLabel"), lines: [t("hoursLine1"), t("hoursLine2")] },
      ]}
      badge={{ title: t("badgeTitle"), body: t("badgeBody") }}
      imageAlt={t("imageAlt")}
    />
  );
}
