import "./_ContactSplit.scss";
import type { ReactNode } from "react";
import Image from "next/image";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import Button from "@/components/ui/Button/Button";
import { GlobeIcon } from "@/components/ui/Icons/Icons";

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
              <p className="contact_section__badge_title">{badge.title}</p>
              <p className="contact_section__badge_body">{badge.body}</p>
            </div>
          </div>
        )}
      </div>

      <div className="container">
        <div className="row">
          <div className="col-12 col-lg-6 contact_section__content">
            <SectionTag tone="dark">{tag}</SectionTag>
            <h2 id={titleId} className="contact_section__title">
              {title}
            </h2>
            <p className="contact_section__body">{body}</p>
            <div className="contact_section__ctas">
              {primary.label !== "" && <Button href={primary.href} variant="white" size="lg">{primary.label}</Button>}
              {secondary.label !== "" && <Button href={secondary.href} variant="ghost_dark" size="lg">{secondary.label}</Button>}
            </div>
            {info && (
              <dl className="contact_section__info">
                {info.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>
                      {row.lines.map((l, i) => (
                        <span key={l}>
                          {i > 0 && <br />}
                          {l}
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
