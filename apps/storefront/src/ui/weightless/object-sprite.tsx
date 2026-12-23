import { cn } from "@/lib/utils";
import type { ObjectKind } from "./kinds";
import bowl from "./objects/bowl.webp";
import box from "./objects/box.webp";
import clock from "./objects/clock.webp";
import cooker from "./objects/cooker.webp";
import fan from "./objects/fan.webp";
import fridge from "./objects/fridge.webp";
import kettle from "./objects/kettle.webp";
import lamp from "./objects/lamp.webp";
import microwave from "./objects/microwave.webp";
import mug from "./objects/mug.webp";
import pan from "./objects/pan.webp";
import toaster from "./objects/toaster.webp";
import vacuum from "./objects/vacuum.webp";
import washer from "./objects/washer.webp";

const PICTURES: Record<ObjectKind, { src: string }> = {
  bowl,
  box,
  clock,
  cooker,
  fan,
  fridge,
  kettle,
  lamp,
  microwave,
  mug,
  pan,
  toaster,
  vacuum,
  washer,
};

/** A drawn household object: decoration only, hidden from assistive tech. */
export function ObjectSprite({
  kind,
  className,
  eager = false,
}: {
  kind: ObjectKind;
  className?: string;
  eager?: boolean;
}) {
  return (
    // biome-ignore lint/performance/noImgElement: a 10 KB picture already at its final size; the optimizer is off for the whole shop (ARCHITECTURE §10.12).
    <img
      src={PICTURES[kind].src}
      alt=""
      aria-hidden="true"
      width={480}
      height={480}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      data-object={kind}
      className={cn("pointer-events-none select-none", className)}
    />
  );
}
