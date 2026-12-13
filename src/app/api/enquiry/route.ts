import { NextResponse } from "next/server";
import axios from "axios";
import { getPublicApiClient } from "@/lib/api";
import { type EnquiryApiPayload, type EnquiryPayload, type EnquiryResponse } from "@/types/contact";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * POST /api/enquiry
 * Validates the browser payload and adapts it to the public enquiries API contract.
 */
export async function POST(req: Request) {
  let parsed: unknown;
  try {
    parsed = await req.json();
  } catch {
    return NextResponse.json<EnquiryResponse>({ ok: false, errors: ["invalid_json"] }, { status: 400 });
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return NextResponse.json<EnquiryResponse>({ ok: false, errors: ["invalid_json"] }, { status: 400 });
  }
  const body = parsed as Partial<EnquiryPayload>;

  const errors: string[] = [];
  const str = (v: unknown, max = 5000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const payload: EnquiryPayload = {
    type: str(body.type, 120),
    fullName: str(body.fullName, 120),
    organisation: str(body.organisation, 160),
    email: str(body.email, 255),
    phone: str(body.phone, 40) || undefined,
    location: str(body.location, 200) || undefined,
    message: str(body.message, 20000),
    technicalDetails: str(body.technicalDetails, 20000) || undefined,
    locale: body.locale === "en" ? "en" : "ar",
  };
  if (!payload.type) errors.push("type");
  if (!payload.fullName) errors.push("fullName");
  if (!payload.organisation) errors.push("organisation");
  if (!EMAIL.test(payload.email)) errors.push("email");
  if (!payload.message) errors.push("message");
  if (errors.length) return NextResponse.json<EnquiryResponse>({ ok: false, errors }, { status: 422 });

  const { phone, location, locale, ...rest } = payload;
  const backendPayload: EnquiryApiPayload = {
    ...rest,
    telephone: phone ?? "",
    countryCity: location ?? "",
    technicalDetails: payload.technicalDetails ?? "",
    language: locale.toUpperCase() as "EN" | "AR",
  };
  try {
    const response = await getPublicApiClient().post<{ data?: { reference?: unknown; message?: unknown } }>(
      "/api/v1/public/enquiries",
      backendPayload,
      { headers: { Accept: "application/json" } },
    );
    const result = response.data?.data;
    return NextResponse.json<EnquiryResponse>({
      ok: true,
      message: typeof result?.message === "string" ? result.message : undefined,
      reference: typeof result?.reference === "string" ? result.reference : undefined,
    });
  } catch (err) {
    const status = axios.isAxiosError(err) ? err.response?.status : undefined;
    console.error("[api/enquiry] upstream failure", status);
    const responseStatus = status === 429 || status === 400 || status === 422 ? status : 502;
    return NextResponse.json<EnquiryResponse>({ ok: false, errors: ["upstream"] }, { status: responseStatus });
  }
}
