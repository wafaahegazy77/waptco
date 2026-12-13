import "./_Breadcrumb.scss";
import { Link } from "@/i18n/routing";

type Crumb = { label: string; href?: string };

/** Home / Current page. Last item is the current page (aria-current). */
export default function Breadcrumb({ items, label, tone = "light" }: { items: Crumb[]; label: string; tone?: "light" | "dark" }) {
  return (
    <nav className={`ui_breadcrumb ui_breadcrumb--${tone}`} aria-label={label}>
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label}>
              {last || !item.href ? (
                <span aria-current={last ? "page" : undefined}>{item.label}</span>
              ) : (
                <Link scroll={false} href={item.href}>{item.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
