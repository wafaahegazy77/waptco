import { routes } from "@/lib/routes";

/** Primary navigation (5 items, as approved in every page PDF). */
export type NavKey = "home" | "about" | "solutions" | "industries" | "contact";

export const navItems: { key: NavKey; href: string }[] = [
  { key: "home", href: routes.home },
  { key: "about", href: routes.about },
  { key: "solutions", href: routes.solutions },
  { key: "industries", href: routes.industries },
  { key: "contact", href: routes.contact },
];

export const enquiryHref = routes.contact;

/** Solutions mega menu: the three connected capabilities + related pages. */
export const solutionsMenu = [
  { key: "technologies", number: "01", href: routes.solutionsTechnologies, image: "/images/shared/nav/nav-technologies.webp", w: 640, h: 399 },
  { key: "chemicals", number: "02", href: routes.solutionsChemicals, image: "/images/shared/nav/nav-chemicals.webp", w: 640, h: 434 },
  { key: "support", number: "03", href: routes.solutionsSupport, image: "/images/shared/nav/nav-support.webp", w: 640, h: 414 },
] as const;

export const solutionsRelated = [
  { key: "partners", href: routes.partners },
  { key: "resources", href: routes.resources },
] as const;
