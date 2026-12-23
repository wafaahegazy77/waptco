export type ResourceCategoryId = string;
export type ResourceCategory = { id: ResourceCategoryId; title: string };
export type ResourceEntry = {
  id: string;
  title: string;
  description: string;
  category: ResourceCategoryId;
  /** Display format, e.g. "PDF" or "Listing". */
  format: string;
  pages: number | null;
  fileAvailable: boolean;
  previewUrl: string | null;
  downloadUrl: string | null;
};

export type ResourcesCopy = {
  hero?: { tag: string | null; title: string | null; lead: string | null; primaryLabel: string | null; primaryHref: string | null; secondaryLabel: string | null; secondaryHref: string | null };
  categories?: { title: string | null; intro: string | null };
  library?: { title: string | null; intro: string | null; searchPlaceholder: string | null };
  cta?: { title: string | null; body: string | null; button: string | null; href: string | null; image: string | null };
};

export type ResourcesData = { categories: ResourceCategory[]; entries: ResourceEntry[]; copy?: ResourcesCopy };
