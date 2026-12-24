import "server-only";
import { cache } from "react";
import type {
  CatalogueRow,
  CatalogueStatus,
  ChemicalFamily,
  MatrixRow,
  SolutionAnchor,
  SolutionBlockContent,
  SolutionButton,
  SolutionsData,
  SupportStep,
} from "@/types/solutions";
import { getPublicApiClient, publicMediaField, safeHref } from "@/lib/api";
import { localizedPublicText, normalizeEditorMarkup } from "@/lib/api/normalize";
import ar from "@/mock-api/solutions.ar.json";
import en from "@/mock-api/solutions.en.json";

type ApiSection = { key?: unknown; content?: unknown; external?: unknown };
type ApiRecord = Record<string, unknown>;

const mocks = { ar: ar as unknown as SolutionsData, en: en as unknown as SolutionsData };
const solutionKeys = ["technologies", "chemicals", "support"] as const;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function localized(value: unknown, locale: string): string | null {
  return localizedPublicText(value, locale);
}

function contentOf(section: ApiSection | undefined): ApiRecord {
  return isRecord(section?.content) ? section.content : {};
}

function textAt(record: ApiRecord, key: string, locale: string): string | null {
  return localized(record[key], locale);
}

function mediaAt(record: ApiRecord, key: string): string | null {
  return publicMediaField(record[key]);
}

function optionalTextAt(
  section: ApiRecord,
  listing: ApiRecord,
  key: string,
  locale: string,
  sectionAvailable: boolean,
): string | null | undefined {
  if (sectionAvailable) return textAt(section, key, locale);
  if (Object.prototype.hasOwnProperty.call(listing, key)) return textAt(listing, key, locale);
  return Object.keys(listing).length ? null : undefined;
}

function href(value: unknown): string | null {
  if (value === null) return "";
  if (typeof value === "string" && !value.trim()) return "";
  if (typeof value !== "string") return null;
  const safe = safeHref(value);
  if (!safe || safe.startsWith("//")) return null;
  return safe.startsWith("/") ? safe.replace(/\/+([?#]|$)/, "$1") || "/" : safe;
}

function button(value: unknown, locale: string, authoritative = false): SolutionButton {
  if (value === null) return { label: "", href: "" };
  if (!isRecord(value)) return { label: authoritative ? "" : null, href: authoritative ? "" : null };
  return {
    label: localized(value.label, locale) ?? (authoritative ? "" : null),
    href: href(value.link) ?? (authoritative ? "" : null),
  };
}

function buttonList(value: unknown, locale: string, authoritative: boolean): SolutionButton[] {
  return Array.isArray(value) ? value.map((item) => button(item, locale, authoritative)) : [];
}

function usableButtons(value: unknown, fallback: unknown, locale: string, authoritative: boolean): SolutionButton[] | undefined {
  const primary = buttonList(value, locale, authoritative).filter((item) => item.label || item.href);
  if (value === null || Array.isArray(value)) return primary;
  if (primary.length) return primary;
  const secondary = buttonList(fallback, locale, authoritative).filter((item) => item.label || item.href);
  if (fallback === null || Array.isArray(fallback) || secondary.length) return secondary;
  if (authoritative) return [];
  return undefined;
}

function blockContent(section: ApiRecord, listing: ApiRecord, locale: string, sectionAvailable: boolean, authoritative: boolean): SolutionBlockContent {
  const text = (key: string) => textAt(section, key, locale) ?? textAt(listing, key, locale);
  const textOrEmpty = (value: string | null) => value ?? (authoritative ? "" : null);
  const badge = (record: ApiRecord, key: string) => (isRecord(record[key]) ? (record[key] as ApiRecord) : {});
  const badgeData = badge(section, "imageBadge");
  const listBadge = badge(listing, "imageBadge");
  const badgeConfigured = Object.prototype.hasOwnProperty.call(section, "imageBadge")
    || Object.prototype.hasOwnProperty.call(listing, "imageBadge");
  const buttons = usableButtons(section.buttons, listing.buttons, locale, authoritative);

  return {
    kicker: textOrEmpty(text("menuLabel")),
    // The listing name is the editable Full Solution Name; sectionHeading can lag behind it.
    title: textOrEmpty(textAt(listing, "name", locale) ?? textAt(section, "sectionHeading", locale) ?? textAt(section, "name", locale)),
    body: textOrEmpty(text("fullDescription") ?? text("shortDescription")),
    note: optionalTextAt(section, listing, "note", locale, sectionAvailable) ?? (authoritative ? "" : undefined),
    image: mediaAt(section, "image") ?? mediaAt(listing, "image") ?? (authoritative ? "" : null),
    badgeTitle: textAt(badgeData, "title", locale) ?? textAt(listBadge, "title", locale) ?? (authoritative ? "" : null),
    badgeSubtitle: textAt(badgeData, "subtitle", locale) ?? textAt(listBadge, "subtitle", locale) ?? (authoritative ? "" : null),
    badgeConfigured: badgeConfigured || authoritative,
    buttons,
  };
}

function normalizedAnchors(
  values: unknown,
  solutions: ApiRecord[],
  locale: string,
  fallback: SolutionAnchor[],
): SolutionAnchor[] {
  const candidates = values === null ? [] : Array.isArray(values) ? values : solutions;
  const anchors = candidates.flatMap((value, index) => {
    if (!isRecord(value) || typeof value.key !== "string") return [];
    const rawAnchor = typeof value.anchor === "string" ? value.anchor.replace(/^#/, "") : "";
    if (!/^[\w-]+$/.test(rawAnchor)) return [];
    const listingName = localized(solutions.find((item) => item.key === value.key)?.name, locale);
    const title = listingName ?? localized(value.sectionHeading, locale) ?? localized(value.name, locale)
      ?? localized(value.menuLabel, locale);
    if (!title) return [];
    const number = value.number == null ? String(index + 1).padStart(2, "0") : String(value.number).padStart(2, "0");
    return [{ id: value.key, number, title, href: `#${rawAnchor}` }];
  });
  return Array.isArray(values) ? anchors : anchors.length ? anchors : fallback;
}

function matrixData(
  framework: ApiRecord,
  columnsSource: unknown,
  locale: string,
  fallback: SolutionsData["matrix"],
): SolutionsData["matrix"] {
  const keys = [...solutionKeys];
  const rawColumns = Array.isArray(columnsSource) ? columnsSource : [];
  const columns = keys.map((key, index) => {
    const item = rawColumns.find((candidate) => isRecord(candidate) && candidate.key === key);
    if (!isRecord(item)) return fallback.columns[index];
    return {
      number: item.number == null ? fallback.columns[index].number : String(item.number).padStart(2, "0"),
      label: localized(item.shortName, locale) ?? fallback.columns[index].label,
    };
  });

  const requirements = framework.requirements;
  if (requirements === null) return { columns, rows: [] };
  if (!Array.isArray(requirements)) return { columns, rows: fallback.rows };
  const rows: MatrixRow[] = requirements.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const prior = fallback.rows[index];
    const label = localized(item.label, locale) ?? prior?.label;
    if (!label) return [];
    const cells = keys.map((key, cellIndex) =>
      typeof item[key] === "boolean" ? item[key] as boolean : prior?.cells[cellIndex] ?? false,
    ) as [boolean, boolean, boolean];
    return [{ id: prior?.id ?? `requirement-${index + 1}`, label, cells }];
  });
  return { columns, rows };
}

function chemicalFamilies(value: unknown, locale: string, fallback: ChemicalFamily[]): ChemicalFamily[] {
  if (value === null) return [];
  if (!Array.isArray(value)) return fallback;
  const families = value.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const title = localized(item.name, locale) ?? localized(item.title, locale);
    if (!title) return [];
    const meta = Array.isArray(item.subTypes)
      ? item.subTypes.map((subtype) => localized(subtype, locale)).filter((text): text is string => Boolean(text)).join(" • ")
      : "";
    return [{ id: fallback[index]?.id ?? `family-${index + 1}`, title, meta }];
  });
  return families;
}

function supportSteps(value: unknown, locale: string, fallback: SupportStep[]): SupportStep[] {
  if (value === null) return [];
  if (!Array.isArray(value)) return fallback;
  const steps = value.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const title = localized(item.title, locale);
    const body = localized(item.description, locale) ?? localized(item.body, locale);
    if (!title || !body) return [];
    return [{ id: fallback[index]?.id ?? `step-${index + 1}`, title, body }];
  });
  return steps;
}

function statusCode(value: unknown): CatalogueStatus {
  const normalized = typeof value === "string" ? value.trim().toLowerCase().replace(/[\s-]+/g, "_") : "";
  if (normalized === "in_stock") return "in_stock";
  if (normalized === "custom") return "custom";
  return "on_enquiry";
}

function catalogueRows(value: unknown, locale: string, fallback: CatalogueRow[]): CatalogueRow[] {
  if (value === null) return [];
  if (!Array.isArray(value)) return fallback;
  const rows = value.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const category = localized(item.category, locale);
    const availability = isRecord(item.availability) ? item.availability : {};
    const families = Array.isArray(item.families)
      ? item.families.map((family) => localized(family, locale)).filter((text): text is string => Boolean(text)).join(", ")
      : "";
    if (!category) return [];
    const code = typeof availability.code === "string" ? availability.code : null;
    return [{
      id: typeof item.id === "string" ? item.id : fallback[index]?.id ?? `catalogue-${index + 1}`,
      category,
      families: Array.isArray(item.families) ? families : fallback[index]?.families || "",
      status: statusCode(code ?? availability.en),
      statusLabel: localized(availability, locale) ?? undefined,
    }];
  });
  return rows;
}

function fallbackData(locale: string): SolutionsData {
  const base = locale === "en" ? mocks.en : mocks.ar;
  const emptyBlock = (): SolutionBlockContent => ({
    kicker: null, title: null, body: null, note: undefined, image: null,
    badgeTitle: null, badgeSubtitle: null, badgeConfigured: false, buttons: undefined,
  });
  return {
    ...base,
    hero: { title: null, lead: null, image: null },
    framework: { label: null, title: null, paragraph: null, summary: null },
    technologies: { ...base.technologies, content: emptyBlock() },
    chemicals: { ...base.chemicals, content: emptyBlock() },
    support: { ...base.support, content: emptyBlock() },
    catalogue: {
      ...base.catalogue,
      content: { label: null, title: null, note: null, footnote: null, image: null, button: { label: null, href: null } },
    },
    contact: { heading: null, text: null, image: null, button1: { label: null, href: null }, button2: { label: null, href: null } },
  };
}

export const getSolutionsData = cache(async (locale: string): Promise<SolutionsData> => {
  const fallback = fallbackData(locale);
  const api = getPublicApiClient();
  const [pageResult, solutionsResult, catalogueResult] = await Promise.allSettled([
    api.get<{ data?: { sections?: ApiSection[] } }>("/api/v1/public/pages-home/solutions", { headers: { Accept: "application/json" } }),
    api.get<{ data?: { solutions?: unknown[]; catalogue?: { data?: unknown[]; meta?: unknown } } }>("/api/v1/public/solutions", { headers: { Accept: "application/json" } }),
    api.get<{ data?: unknown[]; meta?: unknown }>("/api/v1/public/chemical-catalogue", { headers: { Accept: "application/json" } }),
  ]);

  if (pageResult.status === "rejected") console.warn("[api/solutions-page] using bundled fallbacks:", (pageResult.reason as Error).message);
  if (solutionsResult.status === "rejected") console.warn("[api/solutions-list] using bundled fallbacks:", (solutionsResult.reason as Error).message);
  if (catalogueResult.status === "rejected") console.warn("[api/chemical-catalogue] using bundled catalogue:", (catalogueResult.reason as Error).message);

  const pageSections = pageResult.status === "fulfilled" && Array.isArray(pageResult.value.data?.data?.sections)
    ? pageResult.value.data.data.sections
    : [];
  const listingPayload = solutionsResult.status === "fulfilled" && isRecord(solutionsResult.value.data?.data)
    ? solutionsResult.value.data.data
    : {};
  const listingSolutions = Array.isArray(listingPayload.solutions)
    ? listingPayload.solutions.filter(isRecord)
    : [];
  const pageSection = (key: string) => pageSections.find((section) => section.key === key);
  const solution = (key: string) => listingSolutions.find((item) => item.key === key) ?? {};
  const sectionData = (key: string) => contentOf(pageSection(key));

  const hero = sectionData("hero");
  const framework = sectionData("processFramework");
  const solutionSection = pageSection("solutionSections");
  const hasPageAnchors = Boolean(solutionSection && Object.prototype.hasOwnProperty.call(solutionSection, "external"));
  const pageAnchors = hasPageAnchors ? solutionSection?.external : undefined;
  const hasApiResponse = [pageResult, solutionsResult, catalogueResult].some((result) => result.status === "fulfilled");
  const pageAvailable = pageResult.status === "fulfilled";
  const blockApiAvailable = pageAvailable || solutionsResult.status === "fulfilled";
  const apiText = (record: ApiRecord, key: string) => textAt(record, key, locale) ?? (pageAvailable ? "" : null);
  const apiMedia = (record: ApiRecord, key: string) => mediaAt(record, key) ?? (pageAvailable ? "" : null);
  const emptyMatrix: SolutionsData["matrix"] = {
    columns: fallback.matrix.columns.map((column) => ({ ...column, label: "" })),
    rows: [],
  };
  const anchors = normalizedAnchors(pageAnchors, listingSolutions, locale, hasApiResponse ? [] : fallback.anchors);
  const matrix = matrixData(framework, pageAnchors, locale, hasApiResponse ? emptyMatrix : fallback.matrix);

  const technologiesSection = sectionData("technologies");
  const technologiesListing = solution("technologies");
  const chemicalsSection = sectionData("chemicals");
  const chemicalsListing = solution("chemicals");
  const supportSection = sectionData("support");
  const supportListing = solution("support");

  const catalogueInfoSection = pageSection("catalogueInformation");
  const catalogueInfo = contentOf(catalogueInfoSection);
  const catalogueExternal = isRecord(catalogueInfoSection?.external) ? catalogueInfoSection.external : {};
  const pageCatalogue = Array.isArray(catalogueExternal.data) ? catalogueExternal.data : undefined;
  const mainCatalogue = isRecord(listingPayload.catalogue) && Array.isArray(listingPayload.catalogue.data)
    ? listingPayload.catalogue.data
    : undefined;
  const dedicatedCatalogue = catalogueResult.status === "fulfilled" && Array.isArray(catalogueResult.value.data?.data)
    ? catalogueResult.value.data.data
    : undefined;
  const catalogueSource = catalogueResult.status === "fulfilled" && Array.isArray(catalogueResult.value.data?.data)
    ? dedicatedCatalogue
    : Array.isArray(catalogueExternal.data)
      ? pageCatalogue
      : mainCatalogue;
  const pageMeta = isRecord(catalogueExternal.meta) ? catalogueExternal.meta : {};
  const mainCatalogueMeta = isRecord(listingPayload.catalogue) && isRecord(listingPayload.catalogue.meta)
    ? listingPayload.catalogue.meta
    : {};
  const dedicatedMeta = catalogueResult.status === "fulfilled" && isRecord(catalogueResult.value.data?.meta)
    ? catalogueResult.value.data.meta
    : {};
  const updated = textAt(dedicatedMeta, "updatedMonth", locale)
    ?? textAt(pageMeta, "updatedMonth", locale)
    ?? textAt(mainCatalogueMeta, "updatedMonth", locale)
    ?? (hasApiResponse ? "" : fallback.catalogue.updated);

  const contact = sectionData("contact");
  const catalogueButton = button(catalogueInfo.button, locale, pageAvailable);

  return {
    hero: {
      title: apiText(hero, "heading"),
      lead: apiText(hero, "intro"),
      image: apiMedia(hero, "image"),
    },
    framework: {
      label: apiText(framework, "label"),
      title: apiText(framework, "heading"),
      paragraph: apiText(framework, "paragraph"),
      summary: apiText(framework, "summaryLine"),
    },
    anchors,
    matrix,
    technologies: {
      chips: (() => {
        const hasPageValues = Object.prototype.hasOwnProperty.call(technologiesSection, "technologies");
        const hasListingValues = Object.prototype.hasOwnProperty.call(technologiesListing, "technologies");
        if (!hasPageValues && !hasListingValues) return hasApiResponse ? [] : fallback.technologies.chips;
        const source = hasPageValues ? technologiesSection.technologies : technologiesListing.technologies;
        return Array.isArray(source)
          ? source.map((value) => typeof value === "string" ? normalizeEditorMarkup(value) : localized(value, locale)).filter((value): value is string => Boolean(value))
          : [];
      })(),
      content: blockContent(technologiesSection, technologiesListing, locale, Boolean(pageSection("technologies")), blockApiAvailable),
    },
    chemicals: {
      families: chemicalFamilies(
        Object.prototype.hasOwnProperty.call(chemicalsSection, "productCategories")
          ? chemicalsSection.productCategories
          : Object.prototype.hasOwnProperty.call(chemicalsListing, "productCategories")
            ? chemicalsListing.productCategories
            : hasApiResponse ? [] : undefined,
        locale,
        fallback.chemicals.families,
      ),
      content: blockContent(chemicalsSection, chemicalsListing, locale, Boolean(pageSection("chemicals")), blockApiAvailable),
    },
    support: {
      steps: supportSteps(
        Object.prototype.hasOwnProperty.call(supportSection, "supportSteps")
          ? supportSection.supportSteps
          : Object.prototype.hasOwnProperty.call(supportListing, "supportSteps")
            ? supportListing.supportSteps
            : hasApiResponse ? [] : undefined,
        locale,
        fallback.support.steps,
      ),
      content: blockContent(supportSection, supportListing, locale, Boolean(pageSection("support")), blockApiAvailable),
    },
    catalogue: {
      rows: catalogueRows(catalogueSource, locale, hasApiResponse ? [] : fallback.catalogue.rows),
      updated,
      content: {
        label: apiText(catalogueInfo, "label"),
        title: apiText(catalogueInfo, "heading"),
        note: apiText(catalogueInfo, "note"),
        footnote: apiText(catalogueInfo, "footnote"),
        image: apiMedia(catalogueInfo, "image"),
        button: catalogueButton,
      },
    },
    contact: {
      heading: apiText(contact, "heading"),
      text: apiText(contact, "text"),
      image: apiMedia(contact, "image"),
      button1: button(contact.button1, locale, pageAvailable),
      button2: button(contact.button2, locale, pageAvailable),
    },
  };
});
