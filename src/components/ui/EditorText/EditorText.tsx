import { createElement, type ReactNode } from "react";
import { normalizeEditorMarkup } from "@/lib/api/normalize";

type Frame = { tag: string | null; children: ReactNode[] };

const tagNames: Record<string, string> = {
  b: "strong",
  strong: "strong",
  i: "em",
  em: "em",
  u: "u",
  s: "s",
  del: "s",
  mark: "mark",
  sub: "sub",
  sup: "sup",
};

function renderMarkup(markup: string): ReactNode {
  const root: Frame = { tag: null, children: [] };
  const frames = [root];
  const tokens = /<\/?(?:b|strong|i|em|u|s|del|mark|sub|sup)\s*>|<br\s*\/?>/gi;
  let offset = 0;
  let key = 0;

  const closeTop = () => {
    const frame = frames.pop();
    if (!frame?.tag) return;
    frames[frames.length - 1].children.push(createElement(tagNames[frame.tag], { key: `editor-${key++}` }, ...frame.children));
  };

  for (const match of markup.matchAll(tokens)) {
    const index = match.index ?? 0;
    if (index > offset) frames[frames.length - 1].children.push(markup.slice(offset, index));
    const token = match[0];
    if (/^<br/i.test(token)) {
      frames[frames.length - 1].children.push(createElement("br", { key: `editor-${key++}` }));
    } else {
      const closing = token.startsWith("</");
      const tag = token.replace(/[<>/\s]/g, "").toLowerCase();
      if (closing) {
        let openIndex = -1;
        for (let i = frames.length - 1; i > 0; i -= 1) {
          if (frames[i].tag === tag) {
            openIndex = i;
            break;
          }
        }
        if (openIndex > 0) while (frames.length > openIndex) closeTop();
      } else {
        frames.push({ tag, children: [] });
      }
    }
    offset = index + token.length;
  }
  if (offset < markup.length) frames[frames.length - 1].children.push(markup.slice(offset));
  while (frames.length > 1) closeTop();
  return root.children;
}

/** Render safe inline formatting saved by the CMS editor. */
export default function EditorText({ children }: { children: ReactNode }) {
  return typeof children === "string" ? renderMarkup(normalizeEditorMarkup(children)) : children;
}
