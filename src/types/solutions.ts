export type SolutionAnchor = { id: string; number: string; title: string; href: string };
export type MatrixRow = { id: string; label: string; cells: [boolean, boolean, boolean] };
export type ChemicalFamily = { id: string; title: string; meta: string };
export type SupportStep = { id: string; title: string; body: string };
export type CatalogueStatus = "on_enquiry" | "in_stock" | "custom";
export type CatalogueRow = { id: string; category: string; families: string; status: CatalogueStatus };

export type SolutionsData = {
  anchors: SolutionAnchor[];
  matrix: { columns: { number: string; label: string }[]; rows: MatrixRow[] };
  technologies: { chips: string[] };
  chemicals: { families: ChemicalFamily[] };
  support: { steps: SupportStep[] };
  catalogue: { rows: CatalogueRow[]; updated: string };
};
