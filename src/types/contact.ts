export type EnquiryType = "technologies" | "chemicals" | "support" | "general";
export const enquiryTypes: EnquiryType[] = ["technologies", "chemicals", "support", "general"];

export type EnquiryOption = { slug: string; title: string; body: string };

export type ContactFieldKey = "fullName" | "organisation" | "email" | "phone" | "location" | "message" | "technicalDetails";
export type ContactFieldCopy = Partial<Record<ContactFieldKey, { label: string | null; hint: string | null }>>;
export type ContactSettings = {
  headOffice: string | null;
  businessHours: string | null;
  phone: string | null;
  publicEmail: string | null;
  mapLink: string | null;
};
export type ContactSideNotes = {
  nextTitle: string | null;
  nextBody: string | null;
  urgentTitle: string | null;
  urgentBody: string | null;
};
export type ContactIntroCopy = { title: string | null; description: string | null };
export type ContactPageData = {
  intro: ContactIntroCopy;
  privacyBody: string | null;
  types: EnquiryOption[];
  defaultType: string;
  steps: string[];
  step1Question: string | null;
  submitLabel: string | null;
  fields: ContactFieldCopy;
  settings: ContactSettings;
  sideNotes: ContactSideNotes;
};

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

/** Exact request shape accepted by POST /api/v1/public/enquiries. */
export type EnquiryApiPayload = {
  type: string;
  fullName: string;
  organisation: string;
  email: string;
  telephone: string;
  countryCity: string;
  message: string;
  technicalDetails: string;
  language: "EN" | "AR";
};

export type EnquiryResponse = { ok: true; message?: string; reference?: string } | { ok: false; errors: string[] };
