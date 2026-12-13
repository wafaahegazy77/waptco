import "./_CompanyMark.scss";
import Image from "next/image";
import type { CompanyLogo } from "@/types/partners";

/**
 * Tamimi Energy group company mark.
 * Shows the approved logo file when one is supplied (`logo`), otherwise a typographic wordmark of the
 * company's short name — never a redrawn imitation of the real logo.
 * To switch to real logos: put the files in /public/images/partners/logos/ and set `logo` in the partners data.
 */
export default function CompanyMark({ mark, logo, size = "tile", alt = "" }: { mark: string; logo: CompanyLogo; size?: "tile" | "large"; alt?: string }) {
  if (logo) {
    return (
      <span className={`company_mark company_mark--${size} company_mark--logo`}>
        <Image src={logo.src} alt={alt} width={logo.width} height={logo.height} sizes={size === "large" ? "180px" : "110px"} loading="lazy" />
      </span>
    );
  }
  const len = mark.length <= 6 ? "s" : mark.length <= 10 ? "m" : "l";
  return (
    <span className={`company_mark company_mark--${size} company_mark--${len}`} lang="en" dir="ltr" aria-hidden={alt ? undefined : true}>
      <span className="company_mark__text">{mark}</span>
      <span className="company_mark__rule" aria-hidden="true" />
    </span>
  );
}
