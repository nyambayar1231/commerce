import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ProductGalleryShellProps {
  imageCount: number;
  children: ReactNode;
}

/**
 * Reserves the thumbnail strip and dot row geometry for both the server fallback and the
 * streamed gallery, so the swap never shifts the layout.
 */
export function ProductGalleryShell({ imageCount, children }: ProductGalleryShellProps) {
  const showChrome = imageCount > 1;
  const positions = Array.from({ length: imageCount }, (_, position) => position);
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start">
      {showChrome && (
        <div
          aria-hidden="true"
          className="hidden max-h-[40rem] flex-col gap-2 overflow-y-auto p-1 [scrollbar-width:none] md:flex [&::-webkit-scrollbar]:hidden"
        >
          {positions.map((position) => (
            <div
              key={position}
              className={cn(
                "isolate size-20 shrink-0 overflow-hidden rounded-md bg-secondary",
                position === 0
                  ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                  : "opacity-60",
              )}
            />
          ))}
        </div>
      )}
      <div className="w-full min-w-0 flex-1">
        {children}
        {showChrome && (
          <div
            aria-hidden="true"
            className="mt-4 flex items-center justify-center gap-1.5 md:hidden"
          >
            {positions.map((position) => (
              <span
                key={position}
                className={cn(
                  "size-2 rounded-full",
                  position === 0 ? "bg-foreground" : "bg-border",
                )}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
