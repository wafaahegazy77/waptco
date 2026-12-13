"use client";

import { useEffect } from "react";

/** Loads Bootstrap's JS bundle on the client only (kept for future Bootstrap JS components). */
export default function BootstrapClient() {
  useEffect(() => {
    void import("bootstrap/dist/js/bootstrap.bundle.min.js");
  }, []);
  return null;
}
