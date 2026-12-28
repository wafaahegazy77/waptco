export type LabelValue = { id: string; label: string; value: string };
export type IconKey = "globe" | "chat" | "flask";
export type WhyItem = { id: string; icon: IconKey; title: string; body: string };

export type AboutPageCopy = {
  hero?: { eyebrow: string | null; heading: string | null; image: string | null };
  overview?: { label: string | null; title: string | null; paragraph: string | null };
  visionMission?: { label: string | null; vision: string | null; mission: string | null; badge: string | null };
  whySection?: { label: string | null; heading: string | null; image: string | null };
  group?: { label: string | null; heading: string | null; paragraph: string | null; image: string | null };
  contact?: {
    label: string | null;
    heading: string | null;
    text: string | null;
    button1Label: string | null;
    button1Href: string | null;
    button2Label: string | null;
    button2Href: string | null;
    image: string | null;
    imageTitle: string | null;
    imageSubtitle: string | null;
    headOffice: string | null;
    businessHours: string | null;
  };
};

export type AboutData = {
  facts: LabelValue[];
  pillars: LabelValue[];
  why: WhyItem[];
  content: AboutPageCopy;
};
