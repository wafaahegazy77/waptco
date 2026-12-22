import "./_SolutionBlock.scss";
import type { ReactNode } from "react";
import Image from "next/image";
import Reveal from "@/components/animations/Reveal";
import EditorText from "@/components/ui/EditorText/EditorText";

type Props = {
  id: string;
  variant: "light" | "dark" | "tint";
  mediaSide: "start" | "end";
  image: { src: string; alt: string; width: number; height: number };
  /** Overlay pinned on the image (chip / spec badge). */
  overlay?: ReactNode;
  index: string;
  kicker: string;
  title: ReactNode;
  children: ReactNode;
};

/** Split image + content card used by the three Solutions blocks (01 / 02 / 03). */
export default function SolutionBlock({ id, variant, mediaSide, image, overlay, index, kicker, title, children }: Props) {
  return (
    <section id={id} className={`sol_block sol_block--${variant} sol_block--media-${mediaSide}`} aria-labelledby={`${id}-title`}>
      <div className="container">
        <Reveal className="sol_block__card">
          {image.src && <div className="sol_block__media" data-reveal="media">
            <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 992px) 600px, 100vw" loading="lazy" unoptimized />
            {overlay}
          </div>}
          <div className="sol_block__content">
            <p className="sol_block__kicker">
              <span dir="ltr">{index}</span>
              <i aria-hidden="true" />
              <EditorText>{kicker}</EditorText>
            </p>
            <h2 id={`${id}-title`} className="sol_block__title">
              <EditorText>{title}</EditorText>
            </h2>
            {children}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
