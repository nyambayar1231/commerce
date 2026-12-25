import type { ClassValue } from "clsx";
import type * as React from "react";
import { cn } from "@/lib/utils";

/** Canonical PDP image tile shared by the gallery, fallback and skeleton. */
export const PDP_GALLERY_IMAGE_FRAME_CLASS =
  "relative isolate overflow-hidden rounded-card bg-card";

/**
 * Inner clip layer for zoom-sized triggers. The radius is inherited from the trigger, and
 * pointer events stay off so clicks land on the button itself.
 */
export const PDP_GALLERY_IMAGE_CLIP_CLASS =
  "pointer-events-none absolute inset-0 isolate overflow-hidden rounded-[inherit] bg-card";

/**
 * Focus indicator drawn above the image as an inset overlay: an ancestor `overflow-hidden`
 * viewport can never clip an inset ring.
 */
export const PDP_GALLERY_IMAGE_FOCUS_OVERLAY_CLASS =
  "pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_0px_var(--ring)] transition-shadow group-focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]";

/** Marks a focusable shell as a group for the overlay ring and hides the browser outline. */
export const PDP_GALLERY_IMAGE_FOCUS_CLASS = "group focus-visible:outline-none";

/** Outer tap-to-zoom button shell: never put the overflow clip on the focusable element. */
export const PDP_GALLERY_IMAGE_ZOOM_TRIGGER_CLASS = `relative block h-full min-h-0 w-full cursor-zoom-in rounded-card ${PDP_GALLERY_IMAGE_FOCUS_CLASS}`;

export function galleryImageFrameClass(...mix: ClassValue[]): string {
  return cn(PDP_GALLERY_IMAGE_FRAME_CLASS, ...mix);
}

/**
 * The gallery's no-image band. It is capped instead of square so the price and name stay on
 * the first phone screen, where the buy bar is always visible.
 */
export const PDP_GALLERY_EMPTY_IMAGE_FRAME_CLASS =
  "relative flex h-[42svh] max-h-96 w-full items-center justify-center overflow-hidden rounded-card bg-lilac md:h-[56svh] md:max-h-[35rem]";

interface GalleryImageFrameProps extends React.ComponentProps<"div"> {
  className?: string;
}

export function GalleryImageFrame({ className, children, ...props }: GalleryImageFrameProps) {
  return (
    <div className={galleryImageFrameClass(className)} {...props}>
      {children}
    </div>
  );
}
