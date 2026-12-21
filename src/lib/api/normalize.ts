type ApiRecord = Record<string, unknown>;

/**
 * Normalize localized CMS copy while keeping an explicit empty value distinct
 * from a field that was not included in the response.
 */
export function localizedPublicText(
  value: unknown,
  locale: string,
  placeholders: ReadonlySet<string> = new Set(),
): string | null {
  const normalize = (candidate: unknown): string | null | undefined => {
    if (candidate === undefined) return undefined;
    if (candidate === null) return "";
    if (typeof candidate !== "string") return undefined;
    const text = candidate.trim();
    if (!text) return "";
    const marker = text.toLocaleLowerCase().replace(/[؟?!.,،؛:]+$/g, "").trim();
    return placeholders.has(marker) ? null : text;
  };

  if (typeof value === "string") return normalize(value) ?? null;
  if (value === null) return "";
  if (typeof value !== "object" || Array.isArray(value)) return null;

  const record = value as ApiRecord;
  const preferred = normalize(record[locale]);
  const alternate = normalize(record[locale === "ar" ? "en" : "ar"]);
  if (preferred) return preferred;
  if (alternate) return alternate;
  if (preferred === null || alternate === null) return null;
  if (preferred === "" || alternate === "") return "";
  return null;
}
