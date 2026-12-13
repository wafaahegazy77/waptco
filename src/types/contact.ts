export type EnquiryType = "technologies" | "chemicals" | "support" | "general";
export const enquiryTypes: EnquiryType[] = ["technologies", "chemicals", "support", "general"];

export type EnquiryOption = { slug: string; title: string; body: string };

export type EnquiryPayload = {
  type: string;
  fullName: string;
  organisation: string;
  email: string;
  phone?: string;
  location?: string;
  message: string;
  technicalDetails?: string;
  locale: string;
};

export type EnquiryResponse = { ok: true; mode: "demo" | "live"; message?: string } | { ok: false; errors: string[] };
