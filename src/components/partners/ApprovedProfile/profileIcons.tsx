/** Line icons for the six approved-profile fields (replace the A–F letters). Order follows the data. */
const P = {
  // partner name — building
  name: "M4 20V6.5L11 3l7 3.5V20M4 20h16M8 9h2M8 12.5h2M8 16h2M13.5 9h2M13.5 12.5h2M13.5 16h2",
  // relationship — linked chain
  relationship: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  // technology category — layers
  category: "M12 3 3 8l9 5 9-5-9-5ZM3 12.5l9 5 9-5M3 17l9 5 9-5",
  // geographic scope — map pin
  scope: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21ZM12 12.3a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  // approved brand assets — shield check
  brand: "M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6l-7-3ZM9 12l2.2 2.2L15.5 10",
  // technical information — document
  info: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5ZM14 3v5h5M9 13h6M9 17h4",
} as const;
const ORDER = ["name", "relationship", "category", "scope", "brand", "info"] as const;

export function ProfileIcon({ index }: { index: number }) {
  const d = P[ORDER[index % ORDER.length]];
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}
