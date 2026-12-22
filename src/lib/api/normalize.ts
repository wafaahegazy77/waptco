type ApiRecord = Record<string, unknown>;

const namedEntities: Record<string, string> = {
  amp: "&",
  apos: "'",
  copy: "©",
  gt: ">",
  hellip: "…",
  lt: "<",
  mdash: "—",
  nbsp: " ",
  ndash: "–",
  quot: '"',
  reg: "®",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

/** Keep only inline formatting that the site's copy renderer understands. */
export function normalizeEditorMarkup(value: string): string {
  return value
    .replace(/&#(?:x([\da-f]+)|(\d+));?/gi, (entity, hex: string | undefined, decimal: string | undefined) => {
      const codePoint = Number.parseInt(hex ?? decimal ?? "", hex ? 16 : 10);
      if (!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) return " ";
      return String.fromCodePoint(codePoint);
    })
    .replace(/&([a-z]+);/gi, (entity, name: string) => namedEntities[name.toLowerCase()] ?? entity)
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<br\b[^>]*\/?>/gi, "<br />")
    .replace(/<li\b[^>]*>/gi, "<br />• ")
    .replace(/<\/(?:li|p|div|blockquote|dd|dt|figcaption|figure|h[1-6]|section|tr)\s*>/gi, "<br />")
    .replace(/<(?:p|div|blockquote|dd|dt|figcaption|figure|h[1-6]|section|tr)\b[^>]*>/gi, "<br />")
    .replace(/<(\/?)\s*(b|strong|i|em|u|s|del|mark|sub|sup)\b[^>]*>/gi, (_tag, closing: string, name: string) => `<${closing ? "/" : ""}${name.toLowerCase()}>`)
    .replace(/<\/?[a-z][\w:-]*(?:\s[^>]*)?>/gi, (tag) => (/^<\/?(?:b|strong|i|em|u|s|del|mark|sub|sup|br)\s*\/?>$/i.test(tag) ? tag.toLowerCase() : " "))
    .replace(/[\u00a0\s]+/g, " ")
    .trim()
    .replace(/^(?:<br\s*\/?>\s*)+|(?:\s*<br\s*\/?>)+$/gi, "");
}

/** Convert editor HTML to plain copy for attributes, identifiers, and search. */
export function normalizeEditorText(value: string): string {
  return normalizeEditorMarkup(value)
    .replace(/<\/?(?:b|strong|i|em|u|s|del|mark|sub|sup)\s*>/gi, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/[\u00a0\s]+/g, " ")
    .trim();
}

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
    const markup = normalizeEditorMarkup(candidate);
    const text = normalizeEditorText(markup);
    if (!text) return "";
    const marker = text.toLocaleLowerCase().replace(/[؟?!.,،؛:]+$/g, "").trim();
    return placeholders.has(marker) ? null : markup;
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
