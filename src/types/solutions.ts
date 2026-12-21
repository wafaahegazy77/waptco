export type SolutionAnchor = { id: string; number: string; title: string; href: string };
export type MatrixRow = { id: string; label: string; cells: [boolean, boolean, boolean] };
export type ChemicalFamily = { id: string; title: string; meta: string };
export type SupportStep = { id: string; title: string; body: string };
export type CatalogueStatus = "on_enquiry" | "in_stock" | "custom";
export type CatalogueRow = { id: string; category: string; families: string; status: CatalogueStatus; statusLabel?: string };

export type SolutionButton = { label: string | null; href: string | null };
export type SolutionBlockContent = {
  kicker: string | null;
  title: string | null;
  body: string | null;
  note: string | null | undefined;
  image: string | null;
  badgeTitle: string | null;
  badgeSubtitle: string | null;
  badgeConfigured?: boolean;
  buttons?: SolutionButton[];
};

export type SolutionsData = {
  hero: { title: string | null; lead: string | null; image: string | null };
  framework: { label: string | null; title: string | null; paragraph: string | null; summary: string | null };
  anchors: SolutionAnchor[];
  matrix: { columns: { number: string; label: string }[]; rows: MatrixRow[] };
  technologies: { chips: string[]; content: SolutionBlockContent };
  chemicals: { families: ChemicalFamily[]; content: SolutionBlockContent };
  support: { steps: SupportStep[]; content: SolutionBlockContent };
  catalogue: {
    rows: CatalogueRow[];
    updated: string | null;
    content: { label: string | null; title: string | null; note: string | null; footnote: string | null; image: string | null; button: SolutionButton };
  };
  contact: { heading: string | null; text: string | null; image: string | null; button1: SolutionButton; button2: SolutionButton };
};
