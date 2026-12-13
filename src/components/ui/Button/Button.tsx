import "./_Button.scss";
import type { ReactNode } from "react";
import SmartLink from "@/components/ui/SmartLink/SmartLink";
import { ArrowDown, ArrowUpRight } from "@/components/ui/Icons/Icons";

type ButtonProps = {
  href: string | null;
  children: ReactNode;
  /** solid = navy fill · outline = light outline · white = white fill (dark bg) · ghost_dark = outline on dark bg */
  variant?: "solid" | "outline" | "white" | "ghost_dark";
  withArrow?: boolean;
  /** Icon inside the arrow circle (default ↗). */
  arrowIcon?: "up-right" | "down";
  size?: "md" | "lg";
  className?: string;
};

export default function Button({ href, children, variant = "solid", withArrow = false, arrowIcon = "up-right", size = "md", className = "" }: ButtonProps) {
  return (
    <SmartLink href={href} className={`ui_btn ui_btn--${variant} ui_btn--${size} ${withArrow ? "ui_btn--arrow" : ""} ${arrowIcon === "down" ? "ui_btn--icon-down" : ""} ${className}`}>
      <span className="ui_btn__label">{children}</span>
      {withArrow && (
        <span className="ui_btn__icon">
          {arrowIcon === "down" ? <ArrowDown size={12} /> : <ArrowUpRight />}
        </span>
      )}
    </SmartLink>
  );
}
