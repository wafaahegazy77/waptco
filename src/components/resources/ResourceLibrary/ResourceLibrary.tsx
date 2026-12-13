import "./_ResourceLibrary.scss";
import { getTranslations } from "next-intl/server";
import { richTags } from "@/lib/richTags";
import type { ResourcesData } from "@/types/resources";
import LibraryBrowser from "./LibraryBrowser";

/** "Library categories" + "Sample Resource Library" share one filter state (client). */
export default async function ResourceLibrary({ data }: { data: ResourcesData }) {
  const t = await getTranslations("ResourcesPage.library");
  const tc = await getTranslations("Common");

  return (
    <LibraryBrowser
      data={data}
      text={{
        catTitle: t.rich("categoriesTitle", richTags),
        catIntro: t("categoriesIntro"),
        libTitle: t.rich("libraryTitle", richTags),
        libIntro: t("libraryIntro"),
      }}
      labels={{
        entries: t("entries"),
        entry: t("entry"),
        view: t("view"),
        search: t("search"),
        searchLabel: t("searchLabel"),
        all: t("all"),
        filtersLabel: t("filtersLabel"),
        countTemplate: t.raw("countTemplate"),
        pages: t("pages"),
        page: t("page"),
        sampleAvailable: t("sampleAvailable"),
        noFile: t("noFile"),
        preview: t("preview"),
        download: t("download"),
        downloadSample: t("downloadSample"),
        empty: t("empty"),
        dialogNote: t("dialogNote"),
        fileNotSupplied: tc("fileNotSupplied"),
        close: tc("close"),
      }}
    />
  );
}
