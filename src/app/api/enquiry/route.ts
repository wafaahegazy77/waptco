import { NextResponse } from "next/server";
import axios from "axios";
import { enquiryTypes, type EnquiryPayload, type EnquiryResponse } from "@/types/contact";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * POST /api/enquiry
 * Validates the enquiry server-side. When ENQUIRY_ENDPOINT (server-only) is configured the payload is
 * forwarded there (optionally with ENQUIRY_API_KEY); otherwise the route runs in DEMO mode and sends nothing.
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
    type: enquiryTypes.includes(body.type as EnquiryPayload["type"]) ? (body.type as EnquiryPayload["type"]) : "general",
    fullName: str(body.fullName, 200),
    organisation: str(body.organisation, 200),
    email: str(body.email, 254),
    phone: str(body.phone, 40) || undefined,
    location: str(body.location, 200) || undefined,
    message: str(body.message),
    technicalDetails: str(body.technicalDetails) || undefined,
    locale: body.locale === "en" ? "en" : "ar",
  };
  if (!payload.fullName) errors.push("fullName");
  if (!payload.organisation) errors.push("organisation");
  if (!EMAIL.test(payload.email)) errors.push("email");
  if (!payload.message) errors.push("message");
  if (errors.length) return NextResponse.json<EnquiryResponse>({ ok: false, errors }, { status: 422 });

  const endpoint = process.env.ENQUIRY_ENDPOINT;
  if (!endpoint) {
    return NextResponse.json<EnquiryResponse>({ ok: true, mode: "demo" }, { status: 202 });
  }
  try {
    await axios.post(endpoint, payload, {
      timeout: 10_000,
      headers: process.env.ENQUIRY_API_KEY ? { Authorization: `Bearer ${process.env.ENQUIRY_API_KEY}` } : undefined,
    });
    return NextResponse.json<EnquiryResponse>({ ok: true, mode: "live" });
  } catch {
    return NextResponse.json<EnquiryResponse>({ ok: false, errors: ["upstream"] }, { status: 502 });
  }
}
