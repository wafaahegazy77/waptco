import { getHomeSection } from "@/lib/api/homeCopy";
import ContactSplit from "@/components/shared/ContactSplit/ContactSplit";
import { richTags } from "@/lib/richTags";
import { contactLinks } from "./contactData";
import { getTranslations } from "next-intl/server";
import type { AboutPageCopy } from "@/types/about";

/** Home contact CTA (also reused on About). Content from the `Contact` namespace. */
export default async function Contact({ id = "contact", aboutContent }: { id?: string; aboutContent?: AboutPageCopy["contact"] }) {
  if (aboutContent) {
    const t = await getTranslations("Contact");
    return (
      <ContactSplit
        id={id}
        tag={aboutContent.label ?? t("tag")}
        title={aboutContent.heading ?? t.rich("title", richTags)}
        body={aboutContent.text ?? t("body")}
        primary={{ label: aboutContent.button1Label ?? t("primaryCta"), href: aboutContent.button1Href ?? contactLinks.enquiry }}
        secondary={{ label: aboutContent.button2Label ?? t("secondaryCta"), href: aboutContent.button2Href ?? contactLinks.contact }}
        info={[
          { label: t("officeLabel"), lines: [aboutContent.headOffice ?? ""].filter(Boolean) },
          { label: t("hoursLabel"), lines: [aboutContent.businessHours ?? ""].filter(Boolean) },
        ]}
        badge={{ title: aboutContent.imageTitle ?? t("badgeTitle"), body: aboutContent.imageSubtitle ?? t("badgeBody") }}
        imageAlt={t("imageAlt")}
        imageSrc={aboutContent.image}
      />
    );
  }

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
