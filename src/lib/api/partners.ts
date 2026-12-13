import "server-only";
import type { PartnersData } from "@/types/partners";
import { loadPageData } from "./page";
import ar from "@/mock-api/partners.ar.json";
import en from "@/mock-api/partners.en.json";

export const getPartnersData = (locale: string) => loadPageData<PartnersData>("partners", locale, { ar, en });
