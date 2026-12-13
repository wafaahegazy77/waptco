import "./_VisionMission.scss";
import { getTranslations } from "next-intl/server";
import Reveal from "@/components/animations/Reveal";
import { EyeIcon, PinIcon } from "@/components/ui/Icons/Icons";

export default async function VisionMission() {
  const t = await getTranslations("AboutPage.visionMission");

  return (
    <section className="vision_section" aria-labelledby="vision-title">
      <div className="container">
        <h2 id="vision-title" className="vision_section__tag">
          <span aria-hidden="true" className="vision_section__dot" />
          {t("tag")}
        </h2>
        <div className="vision_section__grid">
          <Reveal as="article" className="vm_card vm_card--light">
            <h3>
              <span className="vm_card__icon">
                <EyeIcon size={13} />
              </span>
              {t("visionLabel")}
            </h3>
            <p>{t("visionBody")}</p>
            <p className="vm_card__meta">{t("meta")}</p>
          </Reveal>
          <Reveal as="article" delay={0.1} className="vm_card vm_card--glass">
            <h3>
              <span className="vm_card__icon">
                <PinIcon size={13} />
              </span>
              {t("missionLabel")}
            </h3>
            <p>{t("missionBody")}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
