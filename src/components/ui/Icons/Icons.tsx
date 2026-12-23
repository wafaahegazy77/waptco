import type React from "react";
type IconProps = { className?: string; size?: number };

/** ↗ diagonal arrow (mirrored in RTL via .flip_rtl). */
export function ArrowUpRight({ className = "", size = 12 }: IconProps) {
  return (
    <svg className={`flip_rtl ${className}`} width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
      <path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** → arrow (mirrored in RTL). */
export function ArrowRight({ className = "", size = 14 }: IconProps) {
  return (
    <svg className={`flip_rtl ${className}`} width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">
      <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlusIcon({ className = "", size = 12 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
      <path d="M6 1.5v9M1.5 6h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function GlobeIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.2" />
      <path d="M1.75 8h12.5M8 1.75c1.8 1.9 2.6 3.9 2.6 6.25S9.8 12.35 8 14.25C6.2 12.35 5.4 10.35 5.4 8S6.2 3.65 8 1.75z" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/* ---- Generic UI icons (stroke-based, 16px grid). Decorative: always aria-hidden. ---- */
function Svg({ className = "", size = 16, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}
export const ArrowDown = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 2.5v11M3.5 9 8 13.5 12.5 9" />
  </Svg>
);
export const CheckIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m3.5 8.3 2.8 2.7 6.2-6.2" />
  </Svg>
);
export const EyeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" />
    <circle cx="8" cy="8" r="2" />
  </Svg>
);
export const PinIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 1.8a3.4 3.4 0 0 0-3.4 3.4c0 2.5 3.4 5.3 3.4 5.3s3.4-2.8 3.4-5.3A3.4 3.4 0 0 0 8 1.8z" />
    <path d="M8 10.5v3.7" />
  </Svg>
);
export const ChatIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" />
    <path d="M5 6.3h6M5 8.3h4" />
  </Svg>
);
export const FlaskIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 2h4M6.5 2v4L3 12.6A1 1 0 0 0 3.9 14h8.2a1 1 0 0 0 .9-1.4L9.5 6V2" />
    <path d="M4.6 10h6.8" />
  </Svg>
);
export const InfinityIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 8c-1.3-1.6-2.4-2.6-3.8-2.6a2.6 2.6 0 0 0 0 5.2C5.6 10.6 6.7 9.6 8 8zm0 0c1.3 1.6 2.4 2.6 3.8 2.6a2.6 2.6 0 0 0 0-5.2C10.4 5.4 9.3 6.4 8 8z" />
  </Svg>
);
export const MembraneIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 3v10M5 3v10M7.5 3v10M10 3v10M12.5 3v10" />
  </Svg>
);
export const DotsGridIcon = (p: IconProps) => (
  <svg className={p.className} width={p.size ?? 16} height={p.size ?? 16} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
    {[3.5, 8, 12.5].flatMap((y) => [3.5, 8, 12.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" />))}
  </svg>
);
export const TargetIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="8" cy="8" r="5.8" />
    <circle cx="8" cy="8" r="3.2" />
    <circle cx="8" cy="8" r="0.8" fill="currentColor" />
  </Svg>
);
export const ClockIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="8" cy="8" r="5.8" />
    <path d="M8 4.5V8l2.5 1.6" />
  </Svg>
);
export const ShieldIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 1.8 13 3.7v3.9c0 3-2 5.3-5 6.6-3-1.3-5-3.6-5-6.6V3.7l5-1.9z" />
    <path d="m5.8 7.8 1.5 1.5 3-3" />
  </Svg>
);
export const DropIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 1.8S3.5 7 3.5 10a4.5 4.5 0 0 0 9 0c0-3-4.5-8.2-4.5-8.2z" />
    <path d="M6 10.2a2.2 2.2 0 0 0 2.2 2.2" />
  </Svg>
);
export const GaugeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2.2 11a6 6 0 1 1 11.6 0" />
    <path d="m8 9.2 3-3" />
    <circle cx="8" cy="9.2" r=".8" fill="currentColor" />
    <path d="M4.2 12.4h7.6" />
  </Svg>
);
export const LeafIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M13.5 2.5C7 2.3 3 4.4 3 8.5a4 4 0 0 0 4.2 4c4.3 0 6.4-4.2 6.3-10z" />
    <path d="M2.8 13.5c2-3.2 4.5-5.4 8-7.2" />
  </Svg>
);
export const WaveIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2 6.5c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 2.2-1 3-.6M2 10c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 2.2-1 3-.6" />
  </Svg>
);
export const SearchIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" />
  </Svg>
);
export const CloseIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m4 4 8 8M12 4l-8 8" />
  </Svg>
);
export const SparkIcon = (p: IconProps) => (
  <svg className={p.className} width={p.size ?? 16} height={p.size ?? 16} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8l5.1-1.4z" />
  </svg>
);
