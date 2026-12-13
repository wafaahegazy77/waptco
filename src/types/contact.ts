export type EnquiryType = "technologies" | "chemicals" | "support" | "general";
export const enquiryTypes: EnquiryType[] = ["technologies", "chemicals", "support", "general"];

export type EnquiryPayload = {
  type: EnquiryType;
  fullName: string;
  organisation: string;
  email: string;
  phone?: string;
  location?: string;
  message: string;
  technicalDetails?: string;
  locale: string;
};

export type EnquiryResponse = { ok: true; mode: "demo" | "live" } | { ok: false; errors: string[] };
