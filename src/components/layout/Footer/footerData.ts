import { routes } from "@/lib/routes";

/** Footer link map — mirrors the approved footer columns. */
export const footerCompany = [
  { key: "home", href: routes.home },
  { key: "about", href: routes.about },
  { key: "solutions", href: routes.solutions },
  { key: "technicalSupport", href: routes.solutionsSupport },
  { key: "contact", href: routes.contact },
] as const;

export const footerSolutions = [
  { key: "waterTech", href: routes.solutionsTechnologies },
  { key: "chemicals", href: routes.solutionsChemicals },
  { key: "support", href: routes.solutionsSupport },
  { key: "industries", href: routes.industries },
  { key: "partners", href: routes.partners },
  { key: "resources", href: routes.resources },
] as const;

/** Agency credit in the footer bottom bar (URL to be confirmed by Inspire Studio). */
export const creditLink = "https://inspire.com.sa";

/** Icons for the social platforms configured in the CMS; URLs come from the public API. */
export const socialLinks = [
  { id: "linkedin", label: "LinkedIn", icon: "/images/shared/social/linkedin.webp", href: null },
  { id: "x", label: "X (Twitter)", icon: "/images/shared/social/x.webp", href: null },
  { id: "instagram", label: "Instagram", icon: "/images/shared/social/instagram.webp", href: null },
  { id: "youtube", label: "YouTube", icon: "/images/shared/social/youtube.svg", href: null },
  { id: "facebook", label: "Facebook", icon: "/images/shared/social/facebook.svg", href: null },
] as const;
