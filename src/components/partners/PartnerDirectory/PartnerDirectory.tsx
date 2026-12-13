import "./_PartnerDirectory.scss";
import { getTranslations } from "next-intl/server";
import { richTags } from "@/lib/richTags";
import type { DirectoryEntry } from "@/types/partners";
import DirectoryBrowser from "./DirectoryBrowser";

export default async function PartnerDirectory({ entries }: { entries: DirectoryEntry[] }) {
  const t = await getTranslations("PartnersPage.directory");
  const tc = await getTranslations("Common");
  return (
    <section className="directory_section" id="directory" aria-labelledby="directory-title">
      <div className="container">
        <div className="row directory_section__head">
          <div className="col-12 col-lg-6">
            <h2 id="directory-title" className="directory_section__title">
              {t.rich("title", richTags)}
            </h2>
          </div>
          <div className="col-12 col-lg-5">
            <p className="directory_section__intro">{t("intro")}</p>
          </div>
        </div>
        <DirectoryBrowser
          entries={entries}
          labels={{ list: t("listLabel"), viewProfile: t("viewProfile"), pending: tc("pendingContent"), notSet: t("notSet"), gallery: t("galleryLabel"), sourceNote: t("sourceNote") }}
        />
      </div>
    </section>
  );
}
