"use client";

import { useId, useState, type CSSProperties } from "react";
import type { ComplianceItem } from "@/types/home";
import EditorText from "@/components/ui/EditorText/EditorText";

type Props = { items: ComplianceItem[] };

/**
 * Single-open accordion; first item open by default (as in the PDF).
 * Motion (CSS): surface sweeps in from the reading start, an accent rail grows, the plus morphs
 * into a minus inside a filling disc, and the panel content settles in with a short stagger.
 */
export default function ComplianceAccordion({ items }: Props) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const baseId = useId();

  return (
    <div className="comp_accordion" data-reveal="stagger">
      {items.map((item) => {
        const open = item.id === openId;
        const btnId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        return (
          <div key={item.id} className={`comp_item ${open ? "is_open" : ""}`}>
            <span className="comp_item__sweep" aria-hidden="true" />
            <span className="comp_item__rail" aria-hidden="true" />
            <h3 className="comp_item__heading">
              <button
                id={btnId}
                type="button"
                className="comp_item__trigger"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : item.id)}
              >
                <span className="comp_item__title"><EditorText>{item.title}</EditorText></span>
                <span className="comp_item__icon" aria-hidden="true">
                  <span className="comp_item__bar comp_item__bar--h" />
                  <span className="comp_item__bar comp_item__bar--v" />
                </span>
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={btnId} className="comp_item__panel" inert={!open}>
              <div className="comp_item__panel_inner">
                {item.body && <p><EditorText>{item.body}</EditorText></p>}
                {item.chips.length > 0 && (
                  <ul>
                    {item.chips.map((c, i) => (
                      <li key={c} style={{ "--c": i } as CSSProperties}>
                        <EditorText>{c}</EditorText>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
