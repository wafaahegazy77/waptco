export type TechIcon = "membrane" | "dots" | "target" | "wave";
/** Optional approved logo file; when null the company is shown as a typographic wordmark (`mark`). */
export type CompanyLogo = { src: string; width: number; height: number } | null;
export type PartnerNode = { id: string; label: string; mark: string; logo: CompanyLogo };
export type DirectoryEntry = {
  id: string;
  number: string;
  name: string;
  category: string;
  mark: string;
  logo: CompanyLogo;
  /** Public page about the company (currently the Tamimi Energy group site). */
  href: string | null;
  /** null = profile copy not supplied in the approved design. */
  description: string | null;
  details: { label: string; value: string | null }[];
};
export type TechCategory = { id: string; icon: TechIcon; title: string; body: string };
export type ProfileField = { id: string; letter: string; title: string; body: string };

export type PartnersData = {
  nodes: PartnerNode[];
  directory: DirectoryEntry[];
  categories: TechCategory[];
  profileFields: ProfileField[];
};
