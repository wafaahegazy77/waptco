import type { ReactNode } from "react";

/** Tags allowed inside translation strings: <b>…</b> (bold weight) and <br></br>. */
export const richTags = {
  b: (chunks: ReactNode) => <b>{chunks}</b>,
  br: () => <br />,
};
