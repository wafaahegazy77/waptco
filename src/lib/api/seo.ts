import "server-only";
import { cache } from "react";
import { getPublicApiClient, publicMediaField } from "@/lib/api";
import { normalizeEditorText } from "@/lib/api/normalize";

type ApiSeo = { key?: unknown; path?: unknown; title?: unknown; description?: unknown; image?: unknown };
type ApiEnvelope<T> = { data?: T };

export type PublicSeoData = {
  title: string | null;
  description: string | null;
  image: string | null;
};

function text(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value !== "string") return null;
  const result = normalizeEditorText(value);
  const placeholder = result.toLocaleLowerCase().replace(/[؟?!.,،؛:]+$/g, "").trim();
  return !result ? "" : !["example", "placeholder", "مثال", "نص تجريبي"].includes(placeholder) ? result : null;
}

export const getPublicSeoData = cache(async (key: string, locale: string): Promise<PublicSeoData | null> => {
  if (!/^[a-z0-9-]+$/i.test(key) || (locale !== "en" && locale !== "ar")) return null;
  try {
    const response = await getPublicApiClient().get<ApiEnvelope<ApiSeo>>(
      `/api/v1/public/seo/${encodeURIComponent(key)}/${encodeURIComponent(locale)}`,
      { headers: { Accept: "application/json" } },
    );
    const data = response.data?.data;
    if (!data) return null;
    return {
      title: text(data.title) || null,
      description: text(data.description),
      image: publicMediaField(data.image),
    };
  } catch (error) {
    console.warn(`[api/seo/${key}] using local metadata:`, (error as Error).message);
    return null;
  }
});
