import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  name: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  ariaLabel: string;
  className?: string;
}

/** A breadcrumb trail; hrefs are already-built plain paths. */
export function Breadcrumbs({ items, ariaLabel, className }: BreadcrumbsProps) {
  return (
    <nav aria-label={ariaLabel} className={cn("text-sm text-muted-foreground", className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: crumbs may repeat a name, so the index is part of the key.
              key={`${item.name}-${index}`}
              className="flex min-w-0 items-center gap-1.5"
            >
              {index > 0 ? <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" /> : null}
              {isLast ? (
                <span className="font-medium text-foreground">{item.name}</span>
              ) : item.href !== undefined ? (
                <Link
                  href={item.href}
                  className="transition-colors duration-fast hover:text-foreground"
                >
                  {item.name}
                </Link>
              ) : (
                <span className="font-medium text-foreground">{item.name}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
