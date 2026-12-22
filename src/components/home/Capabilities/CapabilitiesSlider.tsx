"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { CapabilityCard } from "@/types/home";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowUpRight } from "@/components/ui/Icons/Icons";
import EditorText from "@/components/ui/EditorText/EditorText";
import { normalizeEditorText } from "@/lib/api/normalize";

type Props = {
  cards: CapabilityCard[];
  labels: { region: string; prev: string; next: string; cardLink: string };
};

/**
 * Native CSS scroll-snap slider (replaced Swiper: ~100 KB less JS on every page, native touch physics).
 * On desktop both supplied cards fit, so the track doesn't overflow and the dots are hidden.
 * When it overflows, the track is keyboard-focusable (arrow keys scroll it natively) and the dots jump between cards.
 */
export default function CapabilitiesSlider({ cards, labels }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth + 2);
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const slides = Array.from(el.children) as HTMLElement[];
        const start = el.getBoundingClientRect();
        const rtl = getComputedStyle(el).direction === "rtl";
        let best = 0;
        let bestD = Infinity;
        slides.forEach((s, i) => {
          const r = s.getBoundingClientRect();
          const d = Math.abs(rtl ? start.right - r.right : r.left - start.left);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        setActive(best);
      });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const goTo = (i: number) => {
    const el = track.current;
    const slide = el?.children[i] as HTMLElement | undefined;
    if (!el || !slide) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slide.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest", inline: "start" });
  };

  return (
    <div className="cap_slider" role="region" aria-roledescription="carousel" aria-label={labels.region}>
      <ul ref={track} className="cap_slider__track" tabIndex={overflow ? 0 : undefined}>
        {cards.map((card, i) => (
          <li key={card.id} className="cap_slider__slide" aria-label={`${i + 1} / ${cards.length}`}>
            <CapCard card={card} linkLabel={labels.cardLink} />
          </li>
        ))}
      </ul>
      {overflow && (
        <div className="cap_slider__dots">
          {cards.map((card, i) => (
            <button
              key={card.id}
              type="button"
              className={`cap_dot ${i === active ? "is_active" : ""}`}
              aria-label={normalizeEditorText(card.title)}
              aria-current={i === active ? "true" : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CapCard({ card, linkLabel }: { card: CapabilityCard; linkLabel: string }) {
  return (
    <article className="cap_card">
      {card.image.src && <Image className="cap_card__img" src={card.image.src} alt={card.image.alt} width={card.image.width} height={card.image.height} sizes="(min-width: 992px) 420px, 85vw" loading="lazy" />}
      <span className="cap_card__scrim" aria-hidden="true" />
      <div className="cap_card__top">
        <span className="cap_card__tag"><EditorText>{card.tag}</EditorText></span>
        <SmartLink href={card.href} className="cap_card__arrow" ariaLabel={card.href ? `${linkLabel}: ${normalizeEditorText(card.title)}` : undefined}>
          <ArrowUpRight />
        </SmartLink>
      </div>
      <span className="cap_card__num" aria-hidden="true">
        {card.number}
      </span>
      <div className="cap_card__body">
        <h3><EditorText>{card.title}</EditorText></h3>
        <p><EditorText>{card.body}</EditorText></p>
        <ul>
          {card.chips.map((chip, index) => {
            const label = typeof chip === "string" ? chip : chip.label;
            const href = typeof chip === "string" ? null : chip.path;
            return (
              <li key={`${card.id}-chip-${index}`}>
                <SmartLink href={href} className="cap_card__chip_link">
                  <EditorText>{label}</EditorText>
                </SmartLink>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
