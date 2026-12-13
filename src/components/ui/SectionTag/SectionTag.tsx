import "./_SectionTag.scss";
import type { ReactNode } from "react";

type SectionTagProps = { children: ReactNode; tone?: "light" | "dark"; className?: string };

/** Pill-shaped section eyebrow ("ABOUT WAPTCO", "CONTACT", …). */
export default function SectionTag({ children, tone = "light", className = "" }: SectionTagProps) {
  return <p className={`section_tag section_tag--${tone} ${className}`}>{children}</p>;
}
