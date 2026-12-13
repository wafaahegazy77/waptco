/** Single source of truth for internal routes (locale prefix is added by next-intl's <Link>). */
export const routes = {
  home: "/",
  about: "/about",
  solutions: "/solutions",
  solutionsTechnologies: "/solutions#technologies",
  solutionsChemicals: "/solutions#chemicals",
  solutionsSupport: "/solutions#support",
  solutionsCatalogue: "/solutions#catalogue",
  industries: "/industries",
  partners: "/partners",
  resources: "/resources",
  resourcesLibrary: "/resources#library",
  contact: "/contact",
  /** Pre-selects the enquiry type on the Contact form (see ContactForm). */
  contactType: (type: "technologies" | "chemicals" | "support" | "general") => `/contact?type=${type}`,
} as const;
