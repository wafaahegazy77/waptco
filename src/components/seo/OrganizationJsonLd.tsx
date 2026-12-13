import { metadataBase, localePath } from "@/lib/seo";

/**
 * schema.org Organization + WebSite (JSON-LD), rendered once in <head>.
 * Only facts already published on the site are used (name, parent company, office area, business hours).
 * Telephone / email / street address are intentionally omitted until WAPTCO confirms them
 * (see ContactPage "contactBody") — add them here when they are approved.
 */
export default function OrganizationJsonLd({ locale }: { locale: string }) {
  const abs = (p: string) => new URL(p, metadataBase).toString();
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": abs("/#organization"),
    name: "WAPTCO",
    legalName: "Water & Process Technologies Co.",
    alternateName: ["Water & Process Technologies Company", "شركة تقنيات المياه والعمليات"],
    url: abs(localePath(locale, "")),
    logo: abs("/images/shared/logo/waptco-logo.webp"),
    image: abs("/images/shared/og/waptco-og.jpg"),
    parentOrganization: { "@type": "Organization", name: "Tamimi Energy" },
    areaServed: { "@type": "Country", name: "Saudi Arabia" },
    address: { "@type": "PostalAddress", addressLocality: "Jubail Industrial Area", addressCountry: "SA" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "08:00",
      closes: "18:00",
    },
    knowsAbout: ["Water treatment technologies", "Water treatment chemicals", "Industrial water treatment", "Potable water treatment", "Technical support"],
  };
  const site = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": abs("/#website"),
    name: "WAPTCO",
    url: abs("/"),
    inLanguage: ["ar-SA", "en"],
    publisher: { "@id": abs("/#organization") },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([org, site]).replace(/</g, "\\u003c") }} />;
}
