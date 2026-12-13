export type LabelValue = { id: string; label: string; value: string };
export type IconKey = "globe" | "chat" | "flask";
export type WhyItem = { id: string; icon: IconKey; title: string; body: string };

export type AboutData = {
  facts: LabelValue[];
  pillars: LabelValue[];
  why: WhyItem[];
};
