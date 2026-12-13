import "server-only";
import { getApiClient } from "@/lib/api";

/**
 * Generic page-content loader used by every inner page.
 * Calls GET {API_BASE_URL}/pages/{slug}?locale=xx when API_BASE_URL is configured,
 * otherwise (or on error) returns the bundled mock JSON for that locale.
 */
export async function loadPageData<T>(slug: string, locale: string, mocks: Record<string, unknown>): Promise<T> {
  const api = getApiClient();
  if (api) {
    try {
      const { data } = await api.get<T>(`/pages/${encodeURIComponent(slug)}?locale=${encodeURIComponent(locale)}`);
      return data;
    } catch (err) {
      console.warn(`[api/${slug}] falling back to mock data:`, (err as Error).message);
    }
  }
  return (mocks[locale] ?? mocks.ar) as T;
}
