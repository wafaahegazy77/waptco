export type ResourceCategoryId = "company" | "literature" | "datasheets" | "safety" | "publications";
export type ResourceCategory = { id: ResourceCategoryId; title: string };
export type ResourceEntry = {
  id: string;
  title: string;
  description: string;
  category: ResourceCategoryId;
  /** Display format, e.g. "PDF" or "Listing". */
  format: string;
  pages: number | null;
  /** Sample file is promised by the design but NOT supplied yet → url stays null. */
  sampleAvailable: boolean;
  url: string | null;
};

export type ResourcesData = { categories: ResourceCategory[]; entries: ResourceEntry[] };
