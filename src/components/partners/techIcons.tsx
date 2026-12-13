import { DotsGridIcon, MembraneIcon, TargetIcon, WaveIcon } from "@/components/ui/Icons/Icons";
import type { TechIcon } from "@/types/partners";

const map = { membrane: MembraneIcon, dots: DotsGridIcon, target: TargetIcon, wave: WaveIcon } as const;

/** Generic technology glyphs (placeholders — no partner logos are published without authorisation). */
export function TechGlyph({ icon, size = 18 }: { icon: TechIcon; size?: number }) {
  const Icon = map[icon];
  return <Icon size={size} />;
}
