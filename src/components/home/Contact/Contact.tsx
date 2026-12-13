import { getHomeSection } from "@/lib/api/homeCopy";
import ContactSplit from "@/components/shared/ContactSplit/ContactSplit";
import { richTags } from "@/lib/richTags";
import { contactLinks } from "./contactData";

/** Home contact CTA (also reused on About). Content from the `Contact` namespace. */
export default async function Contact({ id = "contact" }: { id?: string }) {
  const { t, image, href } = await getHomeSection("Contact");
  return (
    <ContactSplit
      id={id}
      tag={t("tag")}
      title={t.rich("title", richTags)}
      body={t("body")}
      primary={{ label: t("primaryCta"), href: href("button1", contactLinks.enquiry) }}
      secondary={{ label: t("secondaryCta"), href: href("button2", contactLinks.contact) }}
      info={[
        { label: t("officeLabel"), lines: [t("officeLine1"), t("officeLine2")].filter(Boolean) },
        { label: t("hoursLabel"), lines: [t("hoursLine1"), t("hoursLine2")].filter(Boolean) },
      ]}
      badge={{ title: t("badgeTitle"), body: t("badgeBody") }}
      imageAlt={t("imageAlt")}
      imageSrc={image}
    />
  );
}