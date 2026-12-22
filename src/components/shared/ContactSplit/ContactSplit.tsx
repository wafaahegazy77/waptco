import "./_ContactSplit.scss";
import type { ReactNode } from "react";
import Image from "next/image";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Button from "@/components/ui/Button/Button";
import { GlobeIcon } from "@/components/ui/Icons/Icons";
import EditorText from "@/components/ui/EditorText/EditorText";

export type ContactSplitProps = {
  id?: string;
  tag: string;
  title: ReactNode;
  body: string;
  primary: { label: string; href: string | null };
  secondary: { label: string; href: string | null };
  /** Head office / business hours rows (Home & About). */
  info?: { label: string; lines: string[] }[];
  /** Floating badge over the image (Home & About). */
  badge?: { title: string; body: string };
  imageAlt: string;
  imageSrc?: string | null;
};

export const contactSplitImage = { src: "/images/home/contact/contact-earth.webp", width: 1672, height: 941 };

/** Navy split CTA with the earth image (Home, About, Solutions). */
export default function ContactSplit({ id, tag, title, body, primary, secondary, info, badge, imageAlt, imageSrc }: ContactSplitProps) {
  const titleId = `${id ?? "contact"}-title`;
  return (
    <section className={`contact_section ${info ? "" : "contact_section--compact"}`} id={id} aria-labelledby={titleId}>
      <div className="contact_section__media" data-reveal="globe">
        {(imageSrc == null || imageSrc) && <Image src={imageSrc ?? contactSplitImage.src} alt={imageAlt} width={contactSplitImage.width} height={contactSplitImage.height} sizes="(min-width: 992px) 45vw, 100vw" loading="lazy" />}
        <span className="contact_section__media_fade" aria-hidden="true" />
        <span className="contact_section__sheen" aria-hidden="true" />
        {badge && (
          <div className="contact_section__badge">
            <span className="contact_section__badge_icon">
              <GlobeIcon />
            </span>
            <div>
              <p className="contact_section__badge_title"><EditorText>{badge.title}</EditorText></p>
              <p className="contact_section__badge_body"><EditorText>{badge.body}</EditorText></p>
            </div>
          </div>
        )}
      </div>

      <div className="container">
        <div className="row">
          <div className="col-12 col-lg-6 contact_section__content">
            <SectionTag tone="dark"><EditorText>{tag}</EditorText></SectionTag>
            <h2 id={titleId} className="contact_section__title">
              <EditorText>{title}</EditorText>
            </h2>
            <p className="contact_section__body"><EditorText>{body}</EditorText></p>
            <div className="contact_section__ctas">
              {primary.label !== "" && <Button href={primary.href} variant="white" size="lg"><EditorText>{primary.label}</EditorText></Button>}
              {secondary.label !== "" && <Button href={secondary.href} variant="ghost_dark" size="lg"><EditorText>{secondary.label}</EditorText></Button>}
            </div>
            {info && (
              <dl className="contact_section__info">
                {info.map((row) => (
                  <div key={row.label}>
                    <dt><EditorText>{row.label}</EditorText></dt>
                    <dd>
                      {row.lines.map((l, i) => (
                        <span key={l}>
                          {i > 0 && <br />}
                          <EditorText>{l}</EditorText>
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
