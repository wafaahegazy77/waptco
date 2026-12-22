"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Link, usePathname } from "@/i18n/routing";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons/Icons";
import EditorText from "@/components/ui/EditorText/EditorText";

export type MegaData = {
  eyebrow: string;
  title: ReactNode;
  body: string;
  overview: { label: string; href: string };
  toggle: string;
  regionLabel: string;
  relatedLabel: string;
  cards: { key: string; number: string; href: string; image: { src: string; w: number; h: number }; title: string; kicker: string }[];
  related: { key: string; href: string; label: string }[];
};

type Props = {
  locale: string;
  logo: string;
  items: { key: string; href: string; label: string }[];
  labels: { aria: string; cta: string; open: string; close: string; lang: string; langLabel: string; logoAlt: string };
  enquiryHref: string;
  mega: MegaData;
};

export default function NavbarClient({ locale, logo, items, labels, enquiryHref, mega }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileSub, setMobileSub] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const pathname = usePathname();
  const panelId = useId();
  const megaId = useId();
  const subId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const megaBtnRef = useRef<HTMLButtonElement>(null);
  const megaWrapRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const otherLocale = locale === "ar" ? "en" : "ar";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile panel: Escape, scroll lock, auto-close on desktop resize
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 992px)");
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    document.documentElement.classList.add("nav_locked");
    window.__lenis?.stop();
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      document.documentElement.classList.remove("nav_locked");
      window.__lenis?.start();
    };
  }, [open]);

  // Desktop mega menu: Escape returns focus to the toggle, outside click closes
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        megaBtnRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!megaWrapRef.current?.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [megaOpen]);

  // Close everything on route change
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMegaOpen(false);
    setOpen(false);
  }

  const close = () => setOpen(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const closeMega = () => {
    window.clearTimeout(hoverTimer.current);
    setMegaOpen(false);
  };
  const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const hoverOpen = useCallback(() => {
    if (!finePointer()) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setMegaOpen(true), 90);
  }, []);
  const hoverClose = useCallback(() => {
    if (!finePointer()) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setMegaOpen(false), 220);
  }, []);

  return (
    <header className={`site_nav ${scrolled ? "is_scrolled" : ""} ${open ? "is_open" : ""} ${megaOpen ? "is_mega" : ""}`}>
      <div
        className="site_nav__mega_wrap"
        ref={megaWrapRef}
        onMouseLeave={hoverClose}
        onBlur={(e) => {
          if (!megaWrapRef.current?.contains(e.relatedTarget as Node)) setMegaOpen(false);
        }}
      >
        <div className="site_nav__bar">
          <Link scroll={false} href="/" className="site_nav__logo" onClick={close}>
            {logo && <Image src={logo} alt={labels.logoAlt} width={390} height={111} priority sizes="130px" unoptimized />}
          </Link>

          <nav className="site_nav__links" aria-label={labels.aria}>
            <ul>
              {items.map((item) =>
                item.key === "solutions" ? (
                  <li key={item.key} className={`site_nav__has_mega ${megaOpen ? "is_expanded" : ""}`} onMouseEnter={hoverOpen}>
                    <Link scroll={false} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
                      {item.label}
                    </Link>
                    <button
                      ref={megaBtnRef}
                      type="button"
                      className="site_nav__mega_btn"
                      aria-expanded={megaOpen}
                      aria-controls={megaId}
                      aria-label={mega.toggle}
                      onClick={() => setMegaOpen((v) => !v)}
                    >
                      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                        <path d="M2 3.8 5 6.8l3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    {/* ---------- Desktop mega menu: "one integrated loop" ---------- */}
                    <div id={megaId} className={`sol_mega ${megaOpen ? "is_open" : ""}`} role="region" aria-label={mega.regionLabel} hidden={!megaOpen} onMouseEnter={hoverOpen}>
                      <div className="sol_mega__intro">
                        <p className="sol_mega__eyebrow">
                          <i aria-hidden="true" />
                          <EditorText>{mega.eyebrow}</EditorText>
                        </p>
                        <p className="sol_mega__title"><EditorText>{mega.title}</EditorText></p>
                        <p className="sol_mega__body"><EditorText>{mega.body}</EditorText></p>
                        <Link scroll={false} href={mega.overview.href} className="sol_mega__overview" onClick={closeMega}>
                          <span><EditorText>{mega.overview.label}</EditorText></span>
                          <ArrowRight size={13} />
                        </Link>
                        <div className="sol_mega__related">
                          <p><EditorText>{mega.relatedLabel}</EditorText></p>
                          <ul>
                            {mega.related.map((r) => (
                              <li key={r.key}>
                                <Link scroll={false} href={r.href}>
                                  <EditorText>{r.label}</EditorText>
                                  <ArrowUpRight size={10} />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className={`sol_mega__loop ${hovered !== null ? "has_focus" : ""}`}>
                        <ul className="sol_mega__cards">
                          {mega.cards.map((c, i) => (
                            <li key={c.key} className={hovered === i ? "is_focus" : ""} style={{ ["--i" as string]: i }}>
                              <Link scroll={false} href={c.href} className="sol_mega__card" onClick={closeMega} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(i)} onBlur={() => setHovered(null)}>
                                <span className="sol_mega__media">
                                  <Image src={c.image.src} alt="" width={c.image.w} height={c.image.h} sizes="(min-width: 1200px) 290px, 24vw" loading="lazy" />
                                </span>
                                <span className="sol_mega__kicker"><EditorText>{c.kicker}</EditorText></span>
                                <span className="sol_mega__card_title">
                                  <span><EditorText>{c.title}</EditorText></span>
                                  <ArrowRight size={14} />
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </li>
                ) : (
                  <li key={item.key} onMouseEnter={hoverClose}>
                    <Link scroll={false} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="site_nav__actions">
            <Link href={pathname} locale={otherLocale} className="site_nav__lang" aria-label={labels.langLabel} lang={otherLocale}>
              {labels.lang}
            </Link>
            <Link scroll={false} href={enquiryHref} className="site_nav__cta">
              <span>{labels.cta}</span>
              <span className="site_nav__cta_icon">
                <ArrowUpRight />
              </span>
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="site_nav__toggle"
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={open ? labels.close : labels.open}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="site_nav__burger" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

      </div>

      {/* ---------- Mobile panel ---------- */}
      <div id={panelId} className="site_nav__panel" hidden={!open}>
        <nav aria-label={labels.aria}>
          <ul>
            {items.map((item) =>
              item.key === "solutions" ? (
                <li key={item.key} className="site_nav__sub_parent">
                  <div className="site_nav__sub_row">
                    <Link scroll={false} href={item.href} onClick={close} aria-current={isActive(item.href) ? "page" : undefined}>
                      {item.label}
                    </Link>
                    <button type="button" className={`site_nav__sub_btn ${mobileSub ? "is_open" : ""}`} aria-expanded={mobileSub} aria-controls={subId} aria-label={mega.toggle} onClick={() => setMobileSub((v) => !v)}>
                      <svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                        <path d="M2 3.8 5 6.8l3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                  <div id={subId} className="site_nav__sub" hidden={!mobileSub}>
                    <ul>
                      {mega.cards.map((c) => (
                        <li key={c.key}>
                          <Link scroll={false} href={c.href} onClick={close} className="site_nav__sub_card">
                            <Image src={c.image.src} alt="" width={c.image.w} height={c.image.h} sizes="64px" loading="lazy" />
                            <span>
                              <small><EditorText>{c.kicker}</EditorText></small>
                              <EditorText>{c.title}</EditorText>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="site_nav__sub_related">
                      {mega.related.map((r) => (
                        <Link scroll={false} key={r.key} href={r.href} onClick={close}>
                          <EditorText>{r.label}</EditorText>
                        </Link>
                      ))}
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.key}>
                  <Link scroll={false} href={item.href} onClick={close} aria-current={isActive(item.href) ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="site_nav__panel_actions">
          <Link scroll={false} href={enquiryHref} className="site_nav__cta site_nav__cta--block" onClick={close}>
            <span>{labels.cta}</span>
            <span className="site_nav__cta_icon">
              <ArrowUpRight />
            </span>
          </Link>
          <Link href={pathname} locale={otherLocale} className="site_nav__lang site_nav__lang--block" lang={otherLocale} onClick={close}>
            {labels.langLabel}
          </Link>
        </div>
      </div>
      {open && <button type="button" className="site_nav__scrim" aria-hidden="true" tabIndex={-1} onClick={close} />}
      {megaOpen && <span className="site_nav__mega_scrim" aria-hidden="true" />}
    </header>
  );
}
