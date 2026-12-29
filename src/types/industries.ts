import type { ImageAsset } from "./home";

export type HeroCard = { id: string; title: string; href: string; image: ImageAsset };
export type Factor = { id: string; strong: string; light: string; body: string };
export type AppLink = { id: string; label: string };
export type IndustryCmsIcon = "Target" | "Loop" | "Check" | "Clock" | "Shield" | "Drop" | "Gauge" | "Leaf";
export type Application = {
  id: string;
  index: string;
  strong: string;
  light: string;
  body: string;
  chip: string;
  links: AppLink[];
  image: ImageAsset;
  highlightLayout?: "metrics";
  /** First CMS highlight, displayed in the existing full-width callout. */
  highlight?: { strong: string; rest: string; icon?: IndustryCmsIcon | null };
  /** Remaining CMS highlights, displayed as compact metric cards. */
  stats?: { value: string; label: string; icon?: IndustryCmsIcon | null }[];
  /** Optional badge on the image (Process). */
  badge?: { title: string; body: string; icon?: IndustryCmsIcon | null };
};
export type Question = { id: string; kicker: string; number: string; question: string };
export type CapabilityRow = { id: string; number: string; title: string; body: string; tag: string };

export type IndustriesCopy = {
  hero?: { tag: string | null; title: string | null; cta: string | null; href: string | null };
  factors?: { heading: string | null };
  discovery?: { tag: string | null; title: string | null; body: string | null; action: string | null };
  capabilities?: { tag: string | null; title: string | null; intro: string | null; more: string | null };
  cta?: { title: string | null; body: string | null; button: string | null; href: string | null; image: string | null };
};

export type IndustriesData = {
  heroCards: HeroCard[];
  factors: Factor[];
  applications: Application[];
  questions: Question[];
  capabilities: CapabilityRow[];
  copy?: IndustriesCopy;
};
