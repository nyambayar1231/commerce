"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ProductViewImage } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/ui/atoms/product-image";
import { EmptyStage } from "./empty-stage";
import {
  GalleryImageFrame,
  PDP_GALLERY_IMAGE_CLIP_CLASS,
  PDP_GALLERY_IMAGE_FOCUS_CLASS,
  PDP_GALLERY_IMAGE_FOCUS_OVERLAY_CLASS,
  PDP_GALLERY_IMAGE_ZOOM_TRIGGER_CLASS,
} from "./gallery-image-frame";
import {
  PDP_MAIN_IMAGE_HEIGHT,
  PDP_MAIN_IMAGE_SIZES,
  PDP_MAIN_IMAGE_WIDTH,
  PDP_THUMB_IMAGE_SIZE,
} from "./gallery-layout";
import { GalleryProgressDots } from "./gallery-progress-dots";
import { ProductImageViewer } from "./product-image-viewer";
import { useProductImageViewer } from "./use-product-image-viewer";

interface ProductGalleryProps {
  images: ProductViewImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const t = useTranslations("pdp");
  const imagesKey = images.map((image) => image.src).join("|");
  const [selectedIndex, setSelectedIndex] = useState(0);

  // A variant switch only reorders the same images, so the gallery restarts at the first one.
  // biome-ignore lint/correctness/useExhaustiveDependencies: imagesKey is the intentional reset trigger.
  useEffect(() => {
    setSelectedIndex(0);
  }, [imagesKey]);

  const {
    viewerIndex,
    isViewerOpen,
    openViewer,
    onOpenChange: onViewerOpenChange,
  } = useProductImageViewer(imagesKey);

  if (images.length === 0) return <EmptyStage productName={productName} />;

  const index = Math.min(selectedIndex, images.length - 1);
  const image = images[index];
  if (image === undefined) throw new Error("No image at the selected index");
  const multiple = images.length > 1;

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        {multiple && (
          <div className="hidden max-h-[40rem] flex-col gap-2 overflow-y-auto p-1 [scrollbar-width:none] md:flex [&::-webkit-scrollbar]:hidden">
            {images.map((thumbImage, thumbIndex) => {
              const selected = thumbIndex === index;
              return (
                <button
                  key={thumbImage.id}
                  type="button"
                  aria-label={t("gallery.goToImage", { index: thumbIndex + 1 })}
                  aria-current={selected ? "true" : undefined}
                  onClick={() => setSelectedIndex(thumbIndex)}
                  className={cn(
                    "relative size-20 shrink-0 rounded-md",
                    PDP_GALLERY_IMAGE_FOCUS_CLASS,
                    selected ? "opacity-100" : "opacity-60 hover:opacity-100",
                  )}
                >
                  <span className={cn(PDP_GALLERY_IMAGE_CLIP_CLASS, "rounded-md")}>
                    {/* biome-ignore lint/performance/noImgElement: the API stores a 128 px WebP shown at 80 px. */}
                    <img
                      src={thumbImage.thumb}
                      alt=""
                      width={PDP_THUMB_IMAGE_SIZE}
                      height={PDP_THUMB_IMAGE_SIZE}
                      loading="lazy"
                      draggable={false}
                      className="size-full object-cover"
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      PDP_GALLERY_IMAGE_FOCUS_OVERLAY_CLASS,
                      selected && "shadow-[inset_0_0_0_2px_var(--foreground)]",
                    )}
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className="w-full min-w-0 flex-1">
          <GalleryImageFrame className="group aspect-square w-full">
            <button
              type="button"
              aria-label={t("gallery.viewImage", { name: image.alt, index: index + 1 })}
              onClick={() => openViewer(index)}
              className={PDP_GALLERY_IMAGE_ZOOM_TRIGGER_CLASS}
            >
              <span className={PDP_GALLERY_IMAGE_CLIP_CLASS}>
                <ProductImage
                  image={{ src: image.src, srcSet: image.srcSet, alt: image.alt }}
                  sizes={PDP_MAIN_IMAGE_SIZES}
                  width={PDP_MAIN_IMAGE_WIDTH}
                  height={PDP_MAIN_IMAGE_HEIGHT}
                  priority={index === 0}
                  className="object-contain"
                />
              </span>
              <span aria-hidden="true" className={PDP_GALLERY_IMAGE_FOCUS_OVERLAY_CLASS} />
            </button>

            {multiple && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t("gallery.previousImage")}
                  disabled={index === 0}
                  onClick={() => setSelectedIndex(Math.max(index - 1, 0))}
                  className="absolute top-1/2 left-4 z-10 hidden -translate-y-1/2 border border-border bg-background opacity-0 shadow-none transition-opacity group-hover:opacity-100 disabled:opacity-0 md:flex"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t("gallery.nextImage")}
                  disabled={index === images.length - 1}
                  onClick={() => setSelectedIndex(Math.min(index + 1, images.length - 1))}
                  className="absolute top-1/2 right-4 z-10 hidden -translate-y-1/2 border border-border bg-background opacity-0 shadow-none transition-opacity group-hover:opacity-100 disabled:opacity-0 md:flex"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </Button>
              </>
            )}
          </GalleryImageFrame>

          {multiple && (
            <GalleryProgressDots
              count={images.length}
              activeIndex={index}
              onSelect={setSelectedIndex}
              getAriaLabel={(imageNumber) => t("gallery.goToImage", { index: imageNumber })}
              className="mt-4 justify-center md:hidden"
            />
          )}
        </div>
      </div>

      <ProductImageViewer
        images={images}
        productName={productName}
        initialIndex={viewerIndex ?? 0}
        open={isViewerOpen}
        onOpenChange={onViewerOpenChange}
      />
    </>
  );
}
