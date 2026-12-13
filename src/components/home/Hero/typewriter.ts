/**
 * Typewriter reveal for the hero slides.
 *
 * Every text node inside `[data-type]` elements is temporarily split into grapheme spans that sit in
 * their final layout (hidden until "typed"), so line breaks never jump while typing. A caret follows
 * the last typed character. When typing ends — or is cancelled — the ORIGINAL text nodes are put back,
 * so React's DOM stays intact and Arabic shaping returns to normal in every browser.
 * Screen readers get the full text from a visually-hidden copy while the animated spans are aria-hidden.
 */

type Restore = () => void;

const SPEED: Record<string, number> = { title: 38, lead: 11 };
const GAP_AFTER: Record<string, number> = { title: 160, lead: 0 };

const graphemes = (text: string): string[] => {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment: (t: string) => Iterable<{ segment: string }> } }).Segmenter;
  if (Seg) return Array.from(new Seg(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment);
  return Array.from(text);
};

function split(el: HTMLElement): { chars: HTMLElement[]; restore: Restore } {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  const chars: HTMLElement[] = [];
  const swaps: { original: Text; wrapper: HTMLSpanElement }[] = [];
  for (const node of nodes) {
    if (!node.data) continue;
    const wrapper = document.createElement("span");
    wrapper.className = "tw_chunk";
    wrapper.setAttribute("aria-hidden", "true");
    for (const g of graphemes(node.data)) {
      const c = document.createElement("span");
      c.className = /\s/.test(g) ? "tw_c tw_space" : "tw_c";
      c.textContent = g;
      wrapper.appendChild(c);
      chars.push(c);
    }
    node.replaceWith(wrapper);
    swaps.push({ original: node, wrapper });
  }
  const sr = document.createElement("span");
  sr.className = "visually_hidden tw_sr";
  sr.textContent = nodes.map((n) => n.data).join("");
  el.appendChild(sr);

  return {
    chars,
    restore: () => {
      for (const { original, wrapper } of swaps) if (wrapper.isConnected) wrapper.replaceWith(original);
      sr.remove();
    },
  };
}

/** Types every `[data-type]` element in `root` in document order. Returns a cancel function. */
export function typeSlide(root: HTMLElement, startDelay = 0): () => void {
  const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-type]"));
  if (!targets.length) return () => undefined;

  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const restores: Restore[] = [];
  const caret = document.createElement("span");
  caret.className = "tw_caret";
  caret.setAttribute("aria-hidden", "true");

  // hide all targets in their final layout before the first frame
  // caret sits OUTSIDE the text flow (absolutely positioned next to the last typed glyph), so it can never
  // change line height or create a line-break opportunity inside a word (→ no layout shift)
  const rtl = getComputedStyle(root).direction === "rtl";
  const place = (el: HTMLElement, c: HTMLElement) => {
    if (caret.parentElement !== el) el.appendChild(caret);
    const box = el.getBoundingClientRect();
    const r = c.getBoundingClientRect();
    // transform (not left/top) so moving the caret is never counted as a layout shift
    caret.style.transform = `translate(${(rtl ? r.left : r.right) - box.left}px, ${r.top - box.top}px)`;
    caret.style.height = `${r.height}px`;
  };

  const jobs = targets.map((el) => {
    el.classList.remove("tw_done");
    el.classList.add("tw_typing");
    const { chars, restore } = split(el);
    restores.push(restore);
    return { el, chars, speed: SPEED[el.dataset.type ?? ""] ?? 30, gap: GAP_AFTER[el.dataset.type ?? ""] ?? 0 };
  });

  const finish = () => {
    caret.remove();
    restores.forEach((r) => r());
    targets.forEach((el) => {
      el.classList.remove("tw_typing");
      el.classList.add("tw_done");
    });
  };

  let j = 0;
  let i = 0;
  const step = () => {
    if (cancelled) return;
    const job = jobs[j];
    if (!job) {
      timer = setTimeout(finish, 900); // let the caret blink a moment at the end
      return;
    }
    const c = job.chars[i];
    if (c) {
      c.classList.add("is_on");
      place(job.el, c);
      i += 1;
      // natural rhythm: tiny pause after punctuation, quicker over spaces
      const ch = c.textContent ?? "";
      const extra = /[.,،؛:!?؟—-]/.test(ch) ? job.speed * 4 : /\s/.test(ch) ? -job.speed * 0.4 : 0;
      timer = setTimeout(step, Math.max(4, job.speed + extra + (Math.random() - 0.5) * job.speed * 0.5));
    } else {
      j += 1;
      i = 0;
      timer = setTimeout(step, job.gap);
    }
  };
  timer = setTimeout(step, startDelay);

  return () => {
    cancelled = true;
    clearTimeout(timer);
    finish();
  };
}
