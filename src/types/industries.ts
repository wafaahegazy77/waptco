import type { ImageAsset } from "./home";

export type HeroCard = { id: string; title: string; href: string; image: ImageAsset };
export type Factor = { id: string; strong: string; light: string; body: string };
export type AppLink = { id: string; label: string };
export type Application = {
  id: string;
  index: string;
  strong: string;
  light: string;
  body: string;
  chip: string;
  links: AppLink[];
  image: ImageAsset;
  /** Optional highlight strip (Industrial). */
  highlight?: { strong: string; rest: string };
  /** Optional mini stats (Potable). */
  stats?: { value: string; label: string }[];
  /** Optional badge on the image (Process). */
  badge?: { title: string; body: string };
};
export type Question = { id: string; kicker: string; number: string; question: string };
export type CapabilityRow = { id: string; number: string; title: string; body: string; tag: string };

export type IndustriesData = {
  heroCards: HeroCard[];
  factors: Factor[];
  applications: Application[];
  questions: Question[];
  capabilities: CapabilityRow[];
};
