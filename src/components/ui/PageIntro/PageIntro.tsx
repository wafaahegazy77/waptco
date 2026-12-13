import "./_PageIntro.scss";
import type { ReactNode } from "react";
import Breadcrumb from "@/components/ui/Breadcrumb/Breadcrumb";
import SectionTag from "@/components/ui/SectionTag/SectionTag";

type PageIntroProps = {
  crumbs: { label: string; href?: string }[];
  crumbsLabel: string;
  tag?: string;
  title: ReactNode;
  lead?: string;
  titleId?: string;
  tone?: "light" | "dark";
  children?: ReactNode;
};

/**
 * Shared inner-page hero text block: breadcrumb → tag → H1 → lead → actions.
 * Items carry data-intro-item so <IntroMotion> can stagger them in.
 */
export default function PageIntro({ crumbs, crumbsLabel, tag, title, lead, titleId = "page-title", tone = "light", children }: PageIntroProps) {
  return (
    <div className={`page_intro page_intro--${tone}`}>
      <div data-intro-item>
        <Breadcrumb items={crumbs} label={crumbsLabel} tone={tone} />
      </div>
      {tag && (
        <div data-intro-item>
          <SectionTag tone={tone}>{tag}</SectionTag>
        </div>
      )}
      <h1 id={titleId} className="page_intro__title" data-intro-item>
        {title}
      </h1>
      {lead && (
        <p className="page_intro__lead" data-intro-item>
          {lead}
        </p>
      )}
      {children && (
        <div className="page_intro__actions" data-intro-item>
          {children}
        </div>
      )}
    </div>
  );
}
