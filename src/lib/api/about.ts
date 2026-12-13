import "server-only";
import type { AboutData } from "@/types/about";
import { loadPageData } from "./page";
import ar from "@/mock-api/about.ar.json";
import en from "@/mock-api/about.en.json";

export const getAboutData = (locale: string) => loadPageData<AboutData>("about", locale, { ar, en });
