"use client";

import { type Dispatch, type SetStateAction, useEffect, useState } from "react";

/**
 * Open/close state for the fullscreen product image viewer. The key resets the viewer when a
 * variant switch reorders the images, so it never keeps an index from the old order.
 */
export function useProductImageViewer(imagesKey: string) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: imagesKey is the intentional reset trigger.
  useEffect(() => {
    setViewerIndex(null);
  }, [imagesKey]);

  const isViewerOpen = viewerIndex !== null;
  const openViewer: Dispatch<SetStateAction<number | null>> = setViewerIndex;
  const onOpenChange = (open: boolean) => {
    if (!open) setViewerIndex(null);
  };

  return { viewerIndex, isViewerOpen, openViewer, onOpenChange };
}
