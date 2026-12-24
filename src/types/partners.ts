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
  linkLabel?: string | null;
  sourceNote?: string | null;
  /** null = profile copy not supplied in the approved design. */
  description: string | null;
  details: { label: string; value: string | null }[];
};
export type TechCategory = { id: string; icon: TechIcon; title: string; body: string };
export type ProfileField = { id: string; letter: string; title: string; body: string };

export type PartnersCopy = {
  hero?: { tag: string | null; title: string | null; lead: string | null };
  relationships?: { kicker: string | null; title: string | null; body: string | null; cta: string | null; href: string | null; chip: string | null; image: string | null };
  directory?: { title: string | null; intro: string | null };
  categories?: { tag: string | null; title: string | null; intro: string | null };
  profile?: { tag: string | null; title: string | null; body: string | null };
  cta?: { title: string | null; body: string | null; button: string | null; href: string | null; image: string | null };
};

export type PartnersData = {
  nodes: PartnerNode[];
  directory: DirectoryEntry[];
  categories: TechCategory[];
  profileFields: ProfileField[];
  copy?: PartnersCopy;
};
