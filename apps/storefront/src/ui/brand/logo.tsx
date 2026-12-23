"use client";

import { cn } from "@/lib/utils";
import { useGravity } from "@/ui/weightless/gravity";
import artwork from "./logo.json";

/**
 * The wordmark "hantesi". Its h is also a chair, let go above its shadow; when the shop's gravity
 * is on, it stands on the line with the other letters. The letters take the text colour. The
 * artwork is `logo.json`; `scripts/render-brand.mjs` makes the icons and the share picture from it.
 */
export function Logo({ name, className }: { name: string; className?: string }) {
  const landed = useGravity();
  const move =
    "transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none";
  return (
    <svg
      role="img"
      aria-label={name}
      viewBox={`-9 -105 ${artwork.width + 10} 111`}
      className={cn("block w-auto max-w-full", className)}
    >
      <ellipse
        cx="33"
        cy="-1"
        rx="29"
        ry="5"
        className={cn("fill-pink", move, landed && "opacity-0")}
      />
      <path
        d={artwork.chair}
        fill="currentColor"
        className={move}
        style={{
          transformOrigin: "33px -30px",
          transform: landed ? "none" : "translateY(-16px) rotate(-9deg)",
        }}
      />
      <path d={artwork.letters} fill="currentColor" />
    </svg>
  );
}
