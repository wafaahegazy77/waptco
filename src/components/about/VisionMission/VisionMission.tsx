import "./_VisionMission.scss";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import { EyeIcon, PinIcon } from "@/components/ui/Icons/Icons";
import type { AboutPageCopy } from "@/types/about";

function bodyCopy(value: string | null | undefined, labels: string[]): string | null {
  if (value === "") return "";
  const text = value?.trim();
  if (!text) return null;
  const normalized = text.toLocaleLowerCase();
  return labels.some((label) => normalized === label.toLocaleLowerCase()) ? null : text;
}

export default async function VisionMission({ content }: { content?: AboutPageCopy["visionMission"] }) {
  const t = await getTranslations("AboutPage.visionMission");
  const visionBody = bodyCopy(content?.vision, ["vision", "الرؤية"]) ?? t("visionBody");
  const missionBody = bodyCopy(content?.mission, ["mission", "الرسالة"]) ?? t("missionBody");

  return (
    <section className="vision_section" aria-labelledby="vision-title">
      <div className="container">
        <h2 id="vision-title" className="vision_section__tag">
          <span aria-hidden="true" className="vision_section__dot" />
          {content?.label ?? t("tag")}
        </h2>
        <div className="vision_section__grid">
          <Reveal as="article" className="vm_card vm_card--light">
            <h3>
              <span className="vm_card__icon">
                <EyeIcon size={13} />
              </span>
              {t("visionLabel")}
            </h3>
            <p>{visionBody}</p>
            <p className="vm_card__meta">{content?.badge ?? t("meta")}</p>
          </Reveal>
          <Reveal as="article" delay={0.1} className="vm_card vm_card--glass">
            <h3>
              <span className="vm_card__icon">
                <PinIcon size={13} />
              </span>
              {t("missionLabel")}
            </h3>
            <p>{missionBody}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
