"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight } from "@/components/ui/Icons/Icons";
import CompanyMark from "@/components/partners/CompanyMark/CompanyMark";
import type { DirectoryEntry } from "@/types/partners";
import EditorText from "@/components/ui/EditorText/EditorText";

type Props = {
  entries: DirectoryEntry[];
  labels: { list: string; viewProfile: string; pending: string; notSet: string; gallery: string; sourceNote: string };
};

const gallery = [
  { src: "/images/home/compliance/compliance-chemical.webp", w: 900, h: 986 },
  { src: "/images/about/about-hero-team-mobile.webp", w: 1000, h: 446 },
];

/** Master/detail directory built as ARIA tabs (vertical): arrow keys move between entries. */
export default function DirectoryBrowser({ entries, labels }: Props) {
  const [active, setActive] = useState(entries[0]?.id);
  const baseId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = entries.find((e) => e.id === active) ?? entries[0];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let n = -1;
    if (e.key === "ArrowDown") n = (i + 1) % entries.length;
    else if (e.key === "ArrowUp") n = (i - 1 + entries.length) % entries.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = entries.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setActive(entries[n].id);
    refs.current[n]?.focus();
  };

  return (
    <div className="dir_browser">
      <div className="dir_browser__list" role="tablist" aria-orientation="vertical" aria-label={labels.list}>
        {entries.map((e, i) => {
          const on = e.id === current.id;
          return (
            <button
              key={e.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${e.id}`}
              aria-selected={on}
              aria-controls={`${baseId}-panel`}
              tabIndex={on ? 0 : -1}
              className={`dir_browser__item ${on ? "is_active" : ""}`}
              onClick={() => setActive(e.id)}
              onKeyDown={(ev) => onKey(ev, i)}
            >
              <span className="dir_browser__num">{e.number}</span>
              <span className="dir_browser__name">
                <bdi><EditorText>{e.name}</EditorText></bdi>
              </span>
              <span className="dir_browser__cat"><EditorText>{e.category}</EditorText></span>
              <span className="dir_browser__go" aria-hidden="true">
                <ArrowRight size={11} />
              </span>
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${current.id}`} className="dir_browser__panel" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={current.id} className="dir_browser__detail" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
            <div className="dir_browser__visual">
              <span className="dir_browser__logo">
                <CompanyMark mark={current.mark} logo={current.logo} size="large" />
              </span>
              <ul className="dir_browser__thumbs" aria-label={labels.gallery}>
                {gallery.map((g) => (
                  <li key={g.src}>
                    <Image src={g.src} alt="" width={g.w} height={g.h} sizes="80px" loading="lazy" />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>
                <bdi><EditorText>{current.name}</EditorText></bdi>
              </h3>
              {current.description ? <p className="dir_browser__desc"><EditorText>{current.description}</EditorText></p> : <p className="dir_browser__desc is_pending">{labels.pending}</p>}
              <dl className="dir_browser__facts">
                {current.details.map((d) => (
                  <div key={d.label}>
                    <dt><EditorText>{d.label}</EditorText></dt>
                    <dd className={d.value ? "" : "is_pending"}><EditorText>{d.value ?? labels.notSet}</EditorText></dd>
                  </div>
                ))}
              </dl>
              {current.href ? (
                <a className="dir_browser__profile" href={current.href} target="_blank" rel="noopener noreferrer">
                  <EditorText>{current.linkLabel || labels.viewProfile}</EditorText>
                  <span className="visually_hidden"> ({current.name})</span>
                  <ArrowRight size={11} />
                </a>
              ) : (
                <span className="dir_browser__profile">
                  <EditorText>{current.linkLabel || labels.viewProfile}</EditorText>
                  <span className="visually_hidden"> — {labels.pending}</span>
                </span>
              )}
              <p className="dir_browser__source"><EditorText>{current.sourceNote || labels.sourceNote}</EditorText></p>
            </div>
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
