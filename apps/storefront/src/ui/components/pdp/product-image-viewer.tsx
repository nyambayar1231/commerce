"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ProductViewImage } from "@/lib/catalog/types";
import { GalleryProgressDots } from "./gallery-progress-dots";

interface ProductImageViewerProps {
  images: ProductViewImage[];
  productName: string;
  initialIndex: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductImageViewer({
  images,
  productName,
  initialIndex,
  open,
  onOpenChange,
}: ProductImageViewerProps) {
  const t = useTranslations("pdp");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    if (open) setIndex(initialIndex);
  }, [open, initialIndex]);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    // Closing the native dialog first lets the browser restore focus to the trigger.
    if (dialog && typeof dialog.close === "function") dialog.close();
    onOpenChange(false);
  }, [onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
    }
  }, [open]);

  const showPrevious = useCallback(() => {
    setIndex((current) => (current <= 0 ? Math.max(images.length - 1, 0) : current - 1));
  }, [images.length]);

  const showNext = useCallback(() => {
    setIndex((current) => (current >= images.length - 1 ? 0 : current + 1));
  }, [images.length]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, showPrevious, showNext]);

  const image = images[index];
  if (!open || image === undefined) return null;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the backdrop click is a mouse convenience; Escape closes via onCancel.
    <dialog
      ref={dialogRef}
      aria-label={t("viewer.title", { name: productName })}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="m-0 h-dvh w-screen max-w-none overflow-hidden bg-background p-0 text-foreground"
    >
      <div className="relative isolate flex h-full w-full flex-col overflow-hidden bg-background">
        <div className="relative z-20 flex shrink-0 justify-end px-4 pt-4 pb-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("viewer.close")}
            onClick={close}
            className="text-foreground hover:bg-accent"
          >
            <X className="size-6" aria-hidden="true" />
          </Button>
        </div>

        <div className="relative min-h-0 flex-1">
          {/* biome-ignore lint/performance/noImgElement: the stored 2048 px rung is already final. */}
          <img
            src={image.large}
            alt={t("viewer.imageAlt", { name: productName, index: index + 1 })}
            draggable={false}
            loading="lazy"
            className="absolute inset-0 m-auto h-auto w-auto max-h-full max-w-full object-contain select-none"
          />

          {images.length > 1 && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-between px-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t("viewer.previousImage")}
                onClick={showPrevious}
                className="pointer-events-auto rounded-full bg-background/90 shadow-none"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t("viewer.nextImage")}
                onClick={showNext}
                className="pointer-events-auto rounded-full bg-background/90 shadow-none"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className="relative z-20 flex shrink-0 flex-col items-center gap-2 px-4 pt-3 pb-5">
            <GalleryProgressDots
              count={images.length}
              activeIndex={index}
              onSelect={setIndex}
              getAriaLabel={(imageNumber) =>
                t("viewer.imageAlt", { name: productName, index: imageNumber })
              }
              className="text-foreground"
            />
            <span className="sr-only" aria-live="polite">
              {t("viewer.counter", { current: index + 1, total: images.length })}
            </span>
          </div>
        )}
      </div>
    </dialog>
  );
}
