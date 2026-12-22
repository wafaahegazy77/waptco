import "./_Marquee.scss";
import { getTranslations } from "next-intl/server";
import type { MarqueeItem } from "@/types/home";
import MarqueeMotion from "./MarqueeMotion";
import EditorText from "@/components/ui/EditorText/EditorText";

/** Focus-area ticker. Content is rendered once for screen readers; visual copies are aria-hidden. */
export default async function Marquee({ items }: { items: MarqueeItem[] }) {
  const t = await getTranslations("Marquee");

  const row = (copy: number) => (
    <ul className="marquee_section__row" aria-hidden={copy > 0 ? true : undefined} key={copy}>
      {items.map((item) => (
        <li key={`${copy}-${item.id}`} className={item.emphasis ? "is_strong" : undefined}>
          <span><EditorText>{item.label}</EditorText></span>
          <i aria-hidden="true" className={item.emphasis ? "dot_navy" : "dot_cyan"} />
        </li>
      ))}
    </ul>
  );

  return (
    <section className="marquee_section" aria-label={t("ariaLabel")}>
      <MarqueeMotion pauseLabel={t("pause")} playLabel={t("play")}>
        {row(0)}
        {row(1)}
        {row(2)}
      </MarqueeMotion>
    </section>
  );
}
