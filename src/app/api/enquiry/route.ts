import { NextResponse } from "next/server";
import axios from "axios";
import { type EnquiryPayload, type EnquiryResponse } from "@/types/contact";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * POST /api/enquiry
 * Validates the enquiry server-side. When API_BASE_URL is configured the payload is
 * sent to the backend enquiries endpoint; otherwise the route runs in DEMO mode and sends nothing.
 */
export async function POST(req: Request) {
  let body: Partial<EnquiryPayload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<EnquiryResponse>({ ok: false, errors: ["invalid_json"] }, { status: 400 });
  }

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
  if (!payload.fullName) errors.push("fullName");
  if (!payload.organisation) errors.push("organisation");
  if (!EMAIL.test(payload.email)) errors.push("email");
  if (!payload.message) errors.push("message");
  if (errors.length) return NextResponse.json<EnquiryResponse>({ ok: false, errors }, { status: 422 });

  const base = process.env.API_BASE_URL;
  if (!base) {
    return NextResponse.json<EnquiryResponse>({ ok: true, mode: "demo" }, { status: 202 });
  }
  // Backend contract: different field names, and unknown properties are rejected.
  const { phone, location, locale, ...rest } = payload;
  try {
    const { data } = await axios.post<{ data: { message?: string } }>(
      `${base}/api/v1/public/enquiries`,
      { ...rest, telephone: phone, countryCity: location, language: locale.toUpperCase() },
      { timeout: 10_000, headers: { "X-Locale": locale } },
    );
    return NextResponse.json<EnquiryResponse>({ ok: true, mode: "live", message: data.data.message });
  } catch (err) {
    const status = axios.isAxiosError(err) ? err.response?.status : undefined;
    console.error("[api/enquiry]", status, axios.isAxiosError(err) ? err.response?.data : err);
    return NextResponse.json<EnquiryResponse>({ ok: false, errors: ["upstream"] }, { status: status === 429 ? 429 : 502 });
  }
}
