"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { setGravity, useGravity } from "./gravity";

/** The gravity switch: a real `role="switch"`, so it works from the keyboard too. */
export function GravitySwitch({ className }: { className?: string }) {
  const t = useTranslations("gravity");
  const on = useGravity();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setGravity(!on)}
      className={cn(
        "inline-flex min-h-12 cursor-pointer select-none items-center gap-3 rounded-button bg-white py-2 pr-2.5 pl-5 text-sm font-semibold text-foreground outline-hidden focus-visible:ring-3 focus-visible:ring-foreground focus-visible:ring-offset-2",
        className,
      )}
    >
      {t("label")}
      <span
        aria-hidden="true"
        className="relative h-7 w-12 rounded-full bg-foreground transition-colors"
      >
        {/* The knob sits high and tilted in zero gravity and drops when gravity is on. */}
        <span
          className={cn(
            "absolute top-1 left-1 size-5 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
            on ? "translate-x-5 bg-white" : "bg-pink",
          )}
        />
      </span>
    </button>
  );
}
