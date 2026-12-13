import type { ReactNode } from "react";
import { Link } from "@/i18n/routing";
import { safeHref } from "@/lib/api";

type SmartLinkProps = {
  href: string | null;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
};

/**
 * - "#section"  → plain anchor (smooth-scrolled by Lenis when enabled)
 * - "/route"    → locale-aware next-intl Link
 * - "https://…" → external anchor
 * - null        → non-interactive span (destination not yet defined)
 */
export default function SmartLink({ href, className, children, ariaLabel }: SmartLinkProps) {
  const safe = safeHref(href);
  if (!safe) {
    return (
      <span className={className}>
        {children}
        {ariaLabel && <span className="visually_hidden">{ariaLabel}</span>}
      </span>
    );
  }
  if (safe.startsWith("#")) {
    return (
      <a href={safe} className={className} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  if (safe.startsWith("/")) {
    return (
      <Link scroll={safe.includes("#") ? undefined : false} href={safe} className={className} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <a href={safe} className={className} aria-label={ariaLabel} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
