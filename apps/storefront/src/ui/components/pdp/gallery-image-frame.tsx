// Adapted from saleor-storefront: src/ui/components/shared/gallery-image-frame.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import type { ClassValue } from "clsx";
import { cn } from "@/lib/utils";

/**
 * Canonical PDP image tile surface — shared by the gallery, its fallback and the skeleton.
 *
 * `isolate` + `overflow-hidden` + matching `rounded-lg` prevents image layers from bleeding or
 * clipping at mismatched radii.
 *
 * For tap-to-zoom controls, compose the zoom trigger classes below — never put `overflow-hidden`
 * on the same element that receives focus rings.
 */
export const PDP_GALLERY_IMAGE_FRAME_CLASS =
  "relative isolate overflow-hidden rounded-card bg-card";

/**
 * Inner clip layer for zoom triggers — inherits the trigger's border radius and holds the image
 * so its corners are clipped. `pointer-events-none` keeps clicks on the button itself.
 */
export const PDP_GALLERY_IMAGE_CLIP_CLASS =
  "pointer-events-none absolute inset-0 isolate overflow-hidden rounded-[inherit] bg-card";

/**
 * Focus indicator drawn as an inset overlay ON TOP of the image. Inset rings live inside the
 * element box, so an ancestor `overflow:hidden` viewport can never clip them.
 */
export const PDP_GALLERY_IMAGE_FOCUS_OVERLAY_CLASS =
  "pointer-events-none absolute inset-0 rounded-[inherit] ring-inset ring-ring transition-shadow group-focus-visible:ring-2";

/** Marks the focusable shell as a group and removes the default outline. */
export const PDP_GALLERY_IMAGE_FOCUS_CLASS = "group focus-visible:outline-hidden";

/** Outer tap-to-zoom `<button>` shell — rounded, no overflow clip (the ring is an inset overlay). */
export const PDP_GALLERY_IMAGE_ZOOM_TRIGGER_CLASS = cn(
  "relative block h-full min-h-0 w-full cursor-zoom-in rounded-card",
  PDP_GALLERY_IMAGE_FOCUS_CLASS,
);

export function galleryImageFrameClass(...mix: ClassValue[]) {
  return cn(PDP_GALLERY_IMAGE_FRAME_CLASS, ...mix);
}

/**
 * Empty-state band (the gallery's no-image block): capped so the price and the
 * name stay on the first phone screen (the buy bar is always visible there).
 */
export const PDP_GALLERY_EMPTY_IMAGE_FRAME_CLASS =
  "relative flex h-[42svh] max-h-96 w-full items-center justify-center overflow-hidden rounded-card bg-lilac md:h-[56svh] md:max-h-140";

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
