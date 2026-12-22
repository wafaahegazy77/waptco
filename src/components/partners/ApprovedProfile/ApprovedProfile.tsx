import "./_ApprovedProfile.scss";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import SectionTag from "@/components/ui/SectionTag/SectionTag";
import { ProfileIcon } from "./profileIcons";
import { richTags } from "@/lib/richTags";
import type { PartnersCopy, ProfileField } from "@/types/partners";
import EditorText from "@/components/ui/EditorText/EditorText";

export default async function ApprovedProfile({ fields, copy }: { fields: ProfileField[]; copy?: PartnersCopy["profile"] }) {
  const t = await getTranslations("PartnersPage.profile");
  return (
    <section className="profile_section" aria-labelledby="profile-title">
      <div className="container">
        <div className="row profile_section__row">
          <div className="col-12 col-lg-5">
            <SectionTag><EditorText>{copy?.tag ?? t("tag")}</EditorText></SectionTag>
            <h2 id="profile-title" className="profile_section__title">
              <EditorText>{copy?.title ?? t.rich("title", richTags)}</EditorText>
            </h2>
            <p className="profile_section__body"><EditorText>{copy?.body ?? t("body")}</EditorText></p>
            <div className="profile_section__media" data-reveal="media">
              <Image src="/images/partners/approved-profile.webp" alt={t("imageAlt")} width={900} height={330} sizes="(min-width: 992px) 442px, 100vw" loading="lazy" />
            </div>
          </div>
          <div className="col-12 col-lg-6">
            <ol className="profile_timeline" data-reveal="stagger">
              {fields.map((f, i) => (
                <li key={f.id}>
                  <span className="profile_timeline__node" aria-hidden="true">
                    <ProfileIcon index={i} />
                  </span>
                  <div className="profile_timeline__card">
                    <div>
                      <h3><EditorText>{f.title}</EditorText></h3>
                      <p><EditorText>{f.body}</EditorText></p>
                    </div>
                    <span className="profile_timeline__pill">{t("evidence")}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
