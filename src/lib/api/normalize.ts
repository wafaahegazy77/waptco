type ApiRecord = Record<string, unknown>;

function styledSpans(value: string): string {
  const stack: string[][] = [];
  return value.replace(/<span\b([^>]*)>|<\/span\s*>/gi, (token, attributes: string | undefined) => {
    if (/^<\/span/i.test(token)) {
      const tags = stack.pop() ?? [];
      return [...tags].reverse().map((tag) => `</${tag}>`).join("");
    }

    const style = attributes?.match(/\bstyle\s*=\s*(["'])(.*?)\1/i)?.[2] ?? "";
    const declarations = new Map(
      style.split(";").flatMap((declaration) => {
        const separator = declaration.indexOf(":");
        if (separator < 0) return [];
        return [[declaration.slice(0, separator).trim().toLowerCase(), declaration.slice(separator + 1).trim().toLowerCase()] as const];
      }),
    );
    const tags: string[] = [];
    const weight = declarations.get("font-weight") ?? "";
    if (/^(?:bold|bolder|(?:[6-9]00))(?:\s*!important)?$/.test(weight)) tags.push("strong");
    if (declarations.get("font-style") === "italic" || declarations.get("font-style") === "oblique") tags.push("em");
    const decoration = declarations.get("text-decoration") ?? declarations.get("text-decoration-line") ?? "";
    if (/\bunderline\b/.test(decoration)) tags.push("u");
    if (/\bline-through\b/.test(decoration)) tags.push("s");
    if (declarations.get("vertical-align") === "sub") tags.push("sub");
    if (["super", "sup"].includes(declarations.get("vertical-align") ?? "")) tags.push("sup");
    stack.push(tags);
    return tags.map((tag) => `<${tag}>`).join("");
  });
}

function styledBlocks(value: string): string {
  const stacks = new Map<string, boolean[]>();
  return value.replace(/<(\/?)\s*(p|div|h[1-6]|blockquote)\b([^>]*)>/gi, (_token, closing: string, name: string, attributes: string) => {
    const tag = name.toLowerCase();
    const stack = stacks.get(tag) ?? [];
    stacks.set(tag, stack);
    if (closing) return `${stack.pop() ? "</strong>" : ""}<br />`;
    const style = attributes.match(/\bstyle\s*=\s*(["'])(.*?)\1/i)?.[2] ?? "";
    const weight = style.match(/(?:^|;)\s*font-weight\s*:\s*([^;]+)/i)?.[1]?.trim().toLowerCase();
    const bold = weight
      ? /^(?:bold|bolder|[6-9]00)(?:\s*!important)?$/.test(weight)
      : /^h[1-6]$/.test(tag);
    stack.push(bold);
    return `<br />${bold ? "<strong>" : ""}`;
  });
}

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
  const decoded = value
    .replace(/\bRequest Product Documentatio\b/gi, "Request Product Documentation")
    .replace(/&#(?:x([\da-f]+)|(\d+));?/gi, (entity, hex: string | undefined, decimal: string | undefined) => {
      const codePoint = Number.parseInt(hex ?? decimal ?? "", hex ? 16 : 10);
      if (!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) return " ";
      return String.fromCodePoint(codePoint);
    })
    .replace(/&([a-z]+);/gi, (entity, name: string) => namedEntities[name.toLowerCase()] ?? entity);
  return styledBlocks(styledSpans(decoded))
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
  // An explicitly blank translation is a deliberate CMS value. Only use the
  // other locale when the requested locale was omitted (or marked as a placeholder).
  if (preferred !== undefined && preferred !== null) return preferred;
  if (alternate !== undefined && alternate !== null) return alternate;
  return null;
}
