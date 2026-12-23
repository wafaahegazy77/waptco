"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, CloseIcon, SearchIcon } from "@/components/ui/Icons/Icons";
import type { ResourceCategoryId, ResourceEntry, ResourcesData } from "@/types/resources";
import EditorText from "@/components/ui/EditorText/EditorText";
import { normalizeEditorText } from "@/lib/api/normalize";

type Labels = Record<
  | "entries" | "entry" | "view" | "search" | "searchLabel" | "all" | "filtersLabel" | "countTemplate" | "pages" | "page"
  | "fileAvailable" | "noFile" | "preview" | "download" | "empty" | "dialogNote" | "fileNotSupplied" | "close",
  string
>;
type Props = {
  data: ResourcesData;
  text: { catTitle: ReactNode; catIntro: string; libTitle: ReactNode; libIntro: string };
  labels: Labels;
};

type Filter = "all" | ResourceCategoryId;

export default function LibraryBrowser({ data, text, labels }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<ResourceEntry | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const libraryRef = useRef<HTMLElement>(null);

  const catTitle = (id: ResourceCategoryId) => data.categories.find((c) => c.id === id)?.title ?? id;
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    data.entries.forEach((e) => (c[e.category] = (c[e.category] ?? 0) + 1));
    return c;
  }, [data.entries]);

  const visible = data.entries.filter((e) => (filter === "all" || e.category === filter) && normalizeEditorText(e.title).toLowerCase().includes(query.trim().toLowerCase()));

  const pickCategory = (id: ResourceCategoryId) => {
    setFilter(id);
    setQuery("");
    libraryRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const openPreview = (entry: ResourceEntry) => {
    setPreview(entry);
    dialogRef.current?.showModal();
  };
  const meta = (e: ResourceEntry) => (e.pages ? `${e.format} · ${e.pages} ${e.pages === 1 ? labels.page : labels.pages}` : e.format);

  return (
    <>
      <section className="lib_cats" aria-labelledby="lib-cats-title">
        <div className="container">
          <div className="row lib_cats__head">
            <div className="col-12 col-lg-6">
              <h2 id="lib-cats-title" className="lib_title">
                <EditorText>{text.catTitle}</EditorText>
              </h2>
            </div>
            <div className="col-12 col-lg-5">
              <p className="lib_intro"><EditorText>{text.catIntro}</EditorText></p>
            </div>
          </div>
          <ul className="lib_cats__grid" data-reveal="stagger">
            {data.categories.map((c) => (
              <li key={c.id}>
                <button type="button" className="lib_cat" data-category={c.id} onClick={() => pickCategory(c.id)}>
                  <span className="lib_cat__title"><EditorText>{c.title}</EditorText></span>
                  <span className="lib_cat__go" aria-hidden="true">
                    <ArrowRight size={10} />
                  </span>
                  <span className="lib_cat__meta">
                    {counts[c.id] ?? 0} {(counts[c.id] ?? 0) === 1 ? labels.entry : labels.entries}
                    <i aria-hidden="true" />
                    {labels.view}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lib_section" id="library" ref={libraryRef} aria-labelledby="lib-title">
        <div className="container">
          <div className="row lib_cats__head">
            <div className="col-12 col-lg-6">
              <h2 id="lib-title" className="lib_title">
                <EditorText>{text.libTitle}</EditorText>
              </h2>
            </div>
            <div className="col-12 col-lg-5">
              <p className="lib_intro"><EditorText>{text.libIntro}</EditorText></p>
            </div>
          </div>

          <div className="lib_toolbar">
            <label className="lib_toolbar__search">
              <span className="visually_hidden">{labels.searchLabel}</span>
              <SearchIcon size={15} />
              <input type="search" value={query} placeholder={labels.search} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <div className="lib_toolbar__chips" role="group" aria-label={labels.filtersLabel}>
              {(["all", ...data.categories.map((c) => c.id)] as Filter[]).map((id) => (
                <button key={id} type="button" data-filter={id} aria-pressed={filter === id} className={`lib_chip ${filter === id ? "is_active" : ""}`} onClick={() => setFilter(id)}>
                  {id === "all" ? labels.all : <EditorText>{catTitle(id)}</EditorText>}
                </button>
              ))}
            </div>
          </div>

          <p className="lib_count" aria-live="polite">
            {labels.countTemplate.replace("{shown}", String(visible.length)).replace("{total}", String(data.entries.length))}
          </p>

          {visible.length === 0 ? (
            <p className="lib_empty">{labels.empty}</p>
          ) : (
            <ul className="lib_grid">
              {visible.map((e) => (
                <li key={e.id} className="lib_card" data-category={e.category} data-id={e.id}>
                    <span className={`lib_card__file ${e.fileAvailable ? "is_filled" : ""}`} aria-hidden="true">
                    <span>{e.format}</span>
                  </span>
                  <div className="lib_card__body">
                    <h3><EditorText>{e.title}</EditorText></h3>
                    {e.description !== "" && <p><EditorText>{e.description}</EditorText></p>}
                    <p className="lib_card__meta">
                      <strong><EditorText>{catTitle(e.category)}</EditorText></strong>
                      <span>{meta(e)}</span>
                        <span className={e.fileAvailable ? "is_ok" : ""}><EditorText>{e.fileAvailable ? labels.fileAvailable : labels.noFile}</EditorText></span>
                    </p>
                    <div className="lib_card__actions">
                      <button type="button" className="lib_btn lib_btn--ghost" onClick={() => openPreview(e)}>
                        {labels.preview}
                        <span className="visually_hidden">: {e.title}</span>
                      </button>
                      {e.downloadUrl ? (
                        <a className="lib_btn lib_btn--solid" href={e.downloadUrl}>
                          {labels.download}
                        </a>
                      ) : (
                        <button type="button" className="lib_btn lib_btn--muted" disabled title={labels.fileNotSupplied}>
                          {labels.download}
                          <span className="visually_hidden"> — {labels.fileNotSupplied}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <dialog ref={dialogRef} className="lib_dialog" aria-labelledby="lib-dialog-title" onClose={() => setPreview(null)}>
        {preview && (
          <div className="lib_dialog__inner">
            <button type="button" className="lib_dialog__close" onClick={() => dialogRef.current?.close()} aria-label={labels.close}>
              <CloseIcon size={14} />
            </button>
            <span className={`lib_card__file ${preview.fileAvailable ? "is_filled" : ""}`} aria-hidden="true">
              <span>{preview.format}</span>
            </span>
            <h2 id="lib-dialog-title"><EditorText>{preview.title}</EditorText></h2>
            <p className="lib_card__meta">
              <strong><EditorText>{catTitle(preview.category)}</EditorText></strong>
              <span>{meta(preview)}</span>
            </p>
            {preview.description !== "" && <p><EditorText>{preview.description}</EditorText></p>}
            {preview.previewUrl ? (
              <iframe className="lib_dialog__preview" src={preview.previewUrl} title={`${labels.preview}: ${preview.title}`} />
            ) : (
              <p className="lib_dialog__note">
                {!preview.fileAvailable && <strong>{labels.fileNotSupplied}. </strong>}
                {labels.dialogNote}
              </p>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
