import "server-only";
import type { SolutionsData } from "@/types/solutions";
import { loadPageData } from "./page";
import ar from "@/mock-api/solutions.ar.json";
import en from "@/mock-api/solutions.en.json";

export const getSolutionsData = (locale: string) => loadPageData<SolutionsData>("solutions", locale, { ar, en });
