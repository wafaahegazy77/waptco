"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, m } from "motion/react";
import Image from "next/image";
import type { IndustryTab } from "@/types/home";
import AmbientVideo from "@/components/ui/AmbientVideo/AmbientVideo";
import Button from "@/components/ui/Button/Button";
import { industriesVideo } from "./industriesData";
import EditorText from "@/components/ui/EditorText/EditorText";

type Props = { tabs: IndustryTab[]; defaultId: string; labels: { tabs: string; pending: string; videoPause: string; videoPlay: string } };

/** WAI-ARIA tabs (arrow keys / Home / End). Panel copy cross-fades; image is shared. */
export default function IndustriesTabs({ tabs, defaultId, labels }: Props) {
  const [active, setActive] = useState(defaultId);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];
  if (!current) return null;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = document.documentElement.dir === "rtl";
    const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = rtl ? "ArrowRight" : "ArrowLeft";
    let next = -1;
    if (e.key === nextKey) next = (index + 1) % tabs.length;
    else if (e.key === prevKey) next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="industries_panel" data-reveal="media">
      <picture className="industries_panel__media">
        {current.image.src && <>
          {current.image.srcMobile && <source media="(max-width: 767.98px)" srcSet={current.image.srcMobile} />}
          <Image src={current.image.src} alt={current.image.alt} width={current.image.width} height={current.image.height} loading="lazy" decoding="async" unoptimized />
        </>}
      </picture>
      <AmbientVideo
        desktop={industriesVideo.desktop}
        mobile={industriesVideo.mobile}
        trigger="near"
        labels={{ pause: labels.videoPause, play: labels.videoPlay }}
        className="industries_panel__video"
        buttonClassName="industries_panel__video_btn"
      />
      <span className="industries_panel__scrim" aria-hidden="true" />

      <div className="industries_panel__content">
        <div className="industries_panel__tabs" role="tablist" aria-label={labels.tabs}>
          {tabs.map((tab, i) => {
            const selected = tab.id === current.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                className={`industries_panel__tab ${selected ? "is_active" : ""}`}
                onClick={() => setActive(tab.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
              >
                <EditorText>{tab.label}</EditorText>
              </button>
            );
          })}
        </div>

        <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${current.id}`} className="industries_panel__copy" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={current.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }}>
              <h3><EditorText>{current.title}</EditorText></h3>
              {current.body === null ? <p className="is_pending">{labels.pending}</p> : current.body ? <p><EditorText>{current.body}</EditorText></p> : null}
              {current.cta?.label && current.cta.href && (
                <Button href={current.cta.href} variant="ghost_dark" withArrow className="industries_panel__cta">
                  <EditorText>{current.cta.label}</EditorText>
                </Button>
              )}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
