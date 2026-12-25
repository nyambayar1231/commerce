import { cn } from "@/lib/utils";

interface GalleryProgressDotsProps {
  count: number;
  activeIndex: number;
  onSelect?: (index: number) => void;
  getAriaLabel: (imageNumber: number) => string;
  className?: string;
}

export function GalleryProgressDots({
  count,
  activeIndex,
  onSelect,
  getAriaLabel,
  className,
}: GalleryProgressDotsProps) {
  if (count <= 1) return null;
  const positions = Array.from({ length: count }, (_, position) => position);
  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled row of related dots is group semantics, not a form fieldset.
    <div role="group" className={cn("flex items-center justify-center gap-1.5", className)}>
      {positions.map((position) => {
        const active = position === activeIndex;
        return (
          <button
            key={position}
            type="button"
            aria-label={getAriaLabel(position + 1)}
            aria-current={active ? "true" : undefined}
            disabled={onSelect === undefined}
            onClick={onSelect === undefined ? undefined : () => onSelect(position)}
            className={cn(
              "h-2 rounded-full transition-all",
              active ? "w-5 bg-foreground" : "w-2 bg-border",
              onSelect === undefined && "cursor-default",
              onSelect !== undefined && !active && "hover:bg-muted-foreground",
            )}
          />
        );
      })}
    </div>
  );
}
