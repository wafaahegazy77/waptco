/** Typed contract for Home page content mapped from the public API. */

export type ImageAsset = {
  src: string | null;
  /** Optional smaller source for narrow viewports. */
  srcMobile?: string;
  alt: string;
  width: number;
  height: number;
};

export type MarqueeItem = { id: string; label: string; emphasis: boolean };

export type ApproachStep = { id: string; numeral: string; title: string; body: string };

export type CapabilityChip = string | { label: string; path: string | null };

export type CapabilityCard = {
  id: string;
  tag: string;
  number: string;
  title: string;
  body: string;
  chips: CapabilityChip[];
  image: ImageAsset;
  /** Destination URL is not defined in the approved design yet. */
  href: string | null;
};

export type Stat = { id: string; value: string; label: string; /** Must be confirmed by client before launch. */ needsConfirmation: boolean };

export type ValueCard = { id: string; number: string; title: string; body: string };

export type IndustryTab = {
  id: string;
  label: string;
  title: string;
  /** null = copy not supplied in the approved PDF. */
  body: string | null;
  image: ImageAsset;
  cta?: { label: string; href: string | null };
};

export type ComplianceItem = {
  id: string;
  letter: string;
  title: string;
  /** null = copy not supplied in the approved PDF. */
  body: string | null;
  chips: string[];
};

export type EcosystemCard = { id: string; eyebrow: string; title: string; body: string };

export type HomeData = {
  marquee: MarqueeItem[];
  approach: ApproachStep[];
  capabilities: CapabilityCard[];
  stats: Stat[];
  values: ValueCard[];
  industries: IndustryTab[];
  defaultIndustryId: string;
  compliance: ComplianceItem[];
  ecosystem: { left: EcosystemCard | null; right: EcosystemCard | null };
};
