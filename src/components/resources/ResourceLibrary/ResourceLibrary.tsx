import "./_ResourceLibrary.scss";
import { getTranslations } from "next-intl/server";
import { richTags } from "@/lib/richTags";
import type { ResourcesCopy, ResourcesData } from "@/types/resources";
import LibraryBrowser from "./LibraryBrowser";

/** "Library categories" + "Sample Resource Library" share one filter state (client). */
export default async function ResourceLibrary({ data, copy }: { data: ResourcesData; copy?: ResourcesCopy }) {
  const t = await getTranslations("ResourcesPage.library");
  const tc = await getTranslations("Common");

  return (
    <LibraryBrowser
      data={data}
      text={{
        catTitle: copy?.categories?.title ?? t.rich("categoriesTitle", richTags),
        catIntro: copy?.categories?.intro ?? t("categoriesIntro"),
        libTitle: copy?.library?.title ?? t.rich("libraryTitle", richTags),
        libIntro: copy?.library?.intro ?? t("libraryIntro"),
      }}
      labels={{
        entries: t("entries"),
        entry: t("entry"),
        view: t("view"),
        search: copy?.library?.searchPlaceholder ?? t("search"),
        searchLabel: copy?.library?.searchPlaceholder ?? t("searchLabel"),
        all: t("all"),
        filtersLabel: t("filtersLabel"),
        countTemplate: t.raw("countTemplate"),
        pages: t("pages"),
        page: t("page"),
        fileAvailable: t("fileAvailable"),
        noFile: t("noFile"),
        preview: t("preview"),
        download: t("download"),
        empty: t("empty"),
        dialogNote: t("dialogNote"),
        fileNotSupplied: tc("fileNotSupplied"),
        close: tc("close"),
      }}
    />
  );
}
