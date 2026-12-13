import "server-only";
import type { ResourcesData } from "@/types/resources";
import { loadPageData } from "./page";
import ar from "@/mock-api/resources.ar.json";
import en from "@/mock-api/resources.en.json";

export const getResourcesData = (locale: string) => loadPageData<ResourcesData>("resources", locale, { ar, en });
