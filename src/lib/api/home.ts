import "server-only";
import type { HomeData } from "@/types/home";
import { endpoints, getApiClient } from "@/lib/api";
import homeAr from "@/mock-api/home.ar.json";
import homeEn from "@/mock-api/home.en.json";

const mocks: Record<string, HomeData> = {
  ar: homeAr as HomeData,
  en: homeEn as HomeData,
};

/**
 * Returns Home page content. Uses the real API when API_BASE_URL is configured,
 * otherwise (or on failure) falls back to the local mock JSON.
 */
export async function getHomeData(locale: string): Promise<HomeData> {
  const api = getApiClient();
  if (api) {
    try {
      const { data } = await api.get<HomeData>(endpoints.home(locale));
      return data;
    } catch (err) {
      console.warn("[api/home] falling back to mock data:", (err as Error).message);
    }
  }
  return mocks[locale] ?? mocks.ar;
}
