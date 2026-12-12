import React from "react";

interface BrandMarkProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}

export function BrandMark({ variant = "dark", size = "md" }: BrandMarkProps) {
  const iconSrc =
    variant === "light"
      ? "/images/falcon-mark-light.png"
      : "/images/falcon-mark-dark.png";

  const iconClass =
    size === "sm" ? "h-6 w-6" : size === "lg" ? "h-9 w-9" : "h-7 w-7";
  const primaryText =
    size === "sm"
      ? "text-[15px] tracking-[0.14em]"
      : size === "lg"
      ? "text-2xl tracking-[0.16em]"
      : "text-[18px] tracking-[0.15em]";
  const subText =
    size === "sm"
      ? "text-[9px] tracking-[0.2em]"
      : size === "lg"
      ? "text-[11px] tracking-[0.24em]"
      : "text-[10px] tracking-[0.22em]";

  const colorMain = variant === "light" ? "text-white" : "text-[#111111]";
  const colorSub = variant === "light" ? "text-[#C9C6BE]" : "text-[#5C5B56]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src={iconSrc}
        alt="Paragon Falcon Emblem"
        className={`${iconClass} object-contain shrink-0`}
      />
      <span className="inline-flex items-baseline gap-2">
        <span className={`font-sans font-bold uppercase leading-none ${primaryText} ${colorMain}`}>
          PARAGON
        </span>
        <span className={`font-sans font-medium uppercase leading-none ${subText} ${colorSub}`}>
          FALCON
        </span>
      </span>
    </span>
  );
}
