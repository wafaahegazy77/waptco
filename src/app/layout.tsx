import type { ReactNode } from "react";

// The real <html>/<body> live in app/[locale]/layout.tsx (locale-aware lang/dir).
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
