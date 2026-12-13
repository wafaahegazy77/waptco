import "server-only";
import type { IndustriesData } from "@/types/industries";
import { loadPageData } from "./page";
import ar from "@/mock-api/industries.ar.json";
import en from "@/mock-api/industries.en.json";

export const getIndustriesData = (locale: string) => loadPageData<IndustriesData>("industries", locale, { ar, en });
