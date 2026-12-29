import axios, { type AxiosInstance } from "axios";

/** Public WAPTCO API; all page, settings, global, SEO, and enquiry requests use this origin. */
export const PUBLIC_API_BASE_URL = (
  process.env.WAPTCO_PUBLIC_API_BASE_URL || "https://waptco-api.gamal.inspire-sa.com"
).replace(/\/+$/, "");

let publicClient: AxiosInstance | null = null;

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

/** Resolves relative backend media paths and leaves approved absolute HTTP(S) URLs intact. */
export function resolvePublicMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const value = path.trim();
  if (!value) return null;

  try {
    const isHttpUrl = /^https?:\/\//i.test(value);
    const hasOtherScheme = /^[a-z][a-z\d+.-]*:/i.test(value);
    const url = isHttpUrl
      ? new URL(value)
      : !hasOtherScheme && !value.startsWith("//")
        ? new URL(value, `${PUBLIC_API_BASE_URL}/`)
        : null;
    return url && (url.protocol === "https:" || url.protocol === "http:") ? url.toString() : null;
  } catch {
    return null;
  }
}

function mediaPath(value: unknown, depth = 0): string | null {
  if (typeof value === "string") return value;
  if (depth >= 4 || typeof value !== "object" || value === null) return null;

  if (Array.isArray(value)) {
    for (const item of value) {
      const nested = mediaPath(item, depth + 1);
      if (nested?.trim()) return nested;
    }
    return null;
  }

  const record = value as Record<string, unknown>;
  let hasEmptyPath = false;
  for (const key of ["url", "src", "link", "href", "originalUrl", "original_url", "publicUrl", "public_url", "fileUrl", "file_url", "imageUrl", "image_url", "path", "filePath", "file_path", "location", "downloadUrl", "download_url"]) {
    if (typeof record[key] === "string") {
      const path = record[key] as string;
      if (path.trim()) return path;
      hasEmptyPath = true;
    }
  }
  for (const key of ["data", "attributes", "file", "media", "image", "asset", "original", "preview", "thumbnail"]) {
    const nested = mediaPath(record[key], depth + 1);
    if (nested?.trim()) return nested;
    if (nested === "") hasEmptyPath = true;
  }
  return hasEmptyPath ? "" : null;
}

/** Keeps explicitly cleared CMS media distinct from missing fields and accepts common upload objects. */
export function publicMediaField(value: unknown): string | null {
  if (value === undefined) return null;
  if (value === null) return "";
  const path = mediaPath(value);
  if (path === null || !path.trim()) return "";
  return resolvePublicMediaUrl(path) ?? "";
}

/** Only allows http(s), mailto, tel, hash and root-relative links coming from a CMS. */
export function safeHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const v = href.trim();
  if (v.startsWith("#")) return v;
  if (v.startsWith("/") && !v.startsWith("//")) {
    const path = v.replace(/^\/(?:ar|en)(?=\/|[?#]|$)/i, "");
    if (/^\/[\\/]/.test(path) || path.includes("\\")) return null;
    return path.startsWith("/") ? path : "/" + path;
  }
  try {
    const u = new URL(v, v.startsWith("//") ? "https://waptco.vercel.app" : undefined);
    if (["http:", "https:"].includes(u.protocol) && /^(?:waptco\.vercel\.app|waptco\.inspire-sa\.com)$/i.test(u.host)) {
      if (u.pathname.startsWith("//")) return null;
      return safeHref(u.pathname + u.search + u.hash);
    }
    if (v.startsWith("//")) return null;
    return ["http:", "https:", "mailto:", "tel:"].includes(u.protocol) ? v : null;
  } catch {
    return null;
  }
}
