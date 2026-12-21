import axios, { type AxiosInstance } from "axios";

/**
 * Centralised API client (server-side only).
 * API_BASE_URL / API_SECRET are server-only env vars — never expose them via NEXT_PUBLIC_*.
 */
export const API_BASE_URL = process.env.API_BASE_URL ?? "";

/** Public WAPTCO API; kept separate because API_BASE_URL may point at the CMS. */
export const PUBLIC_API_BASE_URL = (
  process.env.WAPTCO_PUBLIC_API_BASE_URL || "https://waptco-api.gamal.inspire-sa.com"
).replace(/\/+$/, "");

export const endpoints = {
  home: (locale: string) => `/pages/home?locale=${encodeURIComponent(locale)}`,
} as const;

let client: AxiosInstance | null = null;
let publicClient: AxiosInstance | null = null;

export function getApiClient(): AxiosInstance | null {
  if (!API_BASE_URL) return null;
  if (!client) {
    client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10_000,
      headers: process.env.API_SECRET ? { Authorization: `Bearer ${process.env.API_SECRET}` } : undefined,
    });
  }
  return client;
}

/** Public backend endpoints do not require CMS credentials. */
export function getPublicApiClient(): AxiosInstance {
  if (!publicClient) {
    publicClient = axios.create({
      baseURL: PUBLIC_API_BASE_URL,
      timeout: 10_000,
    });
  }
  return publicClient;
}

/** Resolves backend upload paths while leaving approved absolute HTTP(S) media URLs intact. */
export function resolvePublicMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const value = path.trim();
  if (!value) return null;

  try {
    const url = /^https?:\/\//i.test(value)
      ? new URL(value)
      : value.startsWith("/uploads/") || value.startsWith("uploads/")
        ? new URL(value, `${PUBLIC_API_BASE_URL}/`)
        : null;
    return url && (url.protocol === "https:" || url.protocol === "http:") ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Keeps an explicitly cleared CMS media field distinct from a missing field. */
export function publicMediaField(value: unknown): string | null {
  if (value === undefined) return null;
  if (value === null) return "";
  if (typeof value !== "string" || !value.trim()) return "";
  return resolvePublicMediaUrl(value) ?? "";
}

/** Only allows http(s), mailto, tel, hash and root-relative links coming from a CMS. */
export function safeHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const v = href.trim();
  if (v.startsWith("/") || v.startsWith("#")) return v;
  try {
    const u = new URL(v);
    return ["http:", "https:", "mailto:", "tel:"].includes(u.protocol) ? v : null;
  } catch {
    return null;
  }
}
