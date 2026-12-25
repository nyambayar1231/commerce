import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";

export type FilterChoice = {
  key: string;
  label: string;
  href: string;
  selected: boolean;
  /** How deep a category sits in the tree. */
  level?: number;
};

/** How many values are set. Left readable, so it is part of its button's name. */
export function CountBadge({ count }: { count: number }) {
  return (
    <span className="inline-flex h-5 items-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
      {count}
    </span>
  );
}

/** The options as plain links: each one is the same page with one thing changed. */
export function FilterChoiceList({
  choices,
  className,
}: {
  choices: FilterChoice[];
  className?: string;
}) {
  return (
    <ul className={className}>
      {choices.map(({ key, label, href, selected, level }) => (
        <li key={key}>
          <Link
            href={href}
            aria-current={selected ? "true" : undefined}
            style={level ? { paddingLeft: `${0.5 + level}rem` } : undefined}
            className="flex min-h-11 items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent aria-[current]:font-medium"
          >
            <span className="size-4 shrink-0">
              {selected && <Check aria-hidden="true" className="size-4 text-primary" />}
            </span>
            <span className="min-w-0 flex-1">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

interface FilterPillProps {
  /** Unique on the page: the panel's id and the name its position hangs on. */
  id: string;
  label: string;
  count: number;
  heading: string;
  choices: FilterChoice[];
  className?: string;
}

/**
 * A button and the panel under it, with no client JavaScript: a native popover closes itself on a
 * click outside or Escape, and CSS anchor positioning puts it under its button. A browser without
 * anchors shows the panel in the middle of the screen, where it works just as well.
 */
export function FilterPill({ id, label, count, heading, choices, className }: FilterPillProps) {
  const anchor = `--${id}`;
  return (
    <div className={className}>
      <Button
        type="button"
        variant="outline"
        popoverTarget={id}
        className="shrink-0"
        style={{ anchorName: anchor } as CSSProperties}
      >
        {label}
        {count > 0 && <CountBadge count={count} />}
        <ChevronDown aria-hidden="true" className="opacity-50" />
      </Button>
      <div
        id={id}
        popover="auto"
        style={
          {
            positionAnchor: anchor,
            positionArea: "bottom span-right",
            positionTryFallbacks: "flip-inline",
          } as CSSProperties
        }
        className="m-auto w-56 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-elevated supports-[position-area:bottom]:m-0 supports-[position-area:bottom]:mt-1"
      >
        <p className="px-2 py-1.5 text-sm font-semibold">{heading}</p>
        <div className="-mx-1 my-1 h-px bg-border" />
        <FilterChoiceList choices={choices} className="max-h-72 overflow-y-auto" />
      </div>
    </div>
  );
}
