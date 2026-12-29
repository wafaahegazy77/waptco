import EditorText from "@/components/ui/EditorText/EditorText";
import "./_CtaBanner.scss";
import type { ReactNode } from "react";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowRight } from "@/components/ui/Icons/Icons";

export const ctaBannerImage = {
  src: "/images/shared/cta/cta-earth-banner.webp",
  srcMobile: "/images/shared/cta/cta-earth-banner-mobile.webp",
  width: 2000,
  height: 735,
};

type CtaBannerProps = { title: ReactNode; body: string; cta: { label: string; href: string | null }; id?: string; image?: string | null };

/** Rounded earth-image CTA ("Discuss Your Application") — Industries, Partners, Resources. */
export default function CtaBanner({ title, body, cta, id = "cta-banner", image }: CtaBannerProps) {
  const imageCleared = image === "";
  return (
    <section className="cta_banner" aria-labelledby={`${id}-title`}>
      <div className="container">
        <div className="cta_banner__card" data-reveal="media">
          {!imageCleared && <picture className="cta_banner__media">
            {!image && <source media="(max-width: 767.98px)" srcSet={ctaBannerImage.srcMobile} />}
            <img src={image ?? ctaBannerImage.src} alt="" width={ctaBannerImage.width} height={ctaBannerImage.height} loading="lazy" decoding="async" />
          </picture>}
          <div className="cta_banner__content">
            <h2 id={`${id}-title`} className="cta_banner__title">
              <EditorText>{title}</EditorText>
            </h2>
            <p><EditorText>{body}</EditorText></p>
            {cta.label !== "" && <SmartLink href={cta.href} className="cta_banner__btn">
              <span><EditorText>{cta.label}</EditorText></span>
              <ArrowRight size={12} />
            </SmartLink>}
          </div>
        </div>
      </div>
    </section>
  );
}
