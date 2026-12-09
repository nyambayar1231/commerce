"use client";

// Adapted from saleor-storefront: src/ui/components/nav/components/{nav-links-desktop,mega-menu-desktop,mega-menu-link}.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CategoryNavNode } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

// Paper's mega menu rebuilt on the user-menu disclosure pattern (no Radix): a top item with
// children is a button whose panel drops from the header, opened by click or, for a mouse, after
// a short hover. One panel at a time; closed by Escape (focus returns to its trigger), a pointer
// down outside, focus leaving, following a link, or a navigation.

/** The pointer must rest this long before a panel opens (research finding 2: 300–500 ms). */
const HOVER_OPEN_MS = 300;
/** A panel stays this long after the pointer leaves, so a diagonal move into it does not close it. */
const HOVER_CLOSE_MS = 300;
/** Baymard's ceiling for one group (research finding 3): the rest go behind "Бүгдийг үзэх". */
const MAX_CELL_LINKS = 9;

const TOP_LEVEL_CLASS =
  "inline-flex h-11 items-center gap-1 whitespace-nowrap border-b-2 border-transparent text-sm font-medium text-muted-foreground transition-colors duration-fast hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

const PANEL_HEADING_CLASS =
  "block break-words text-sm font-semibold text-foreground transition-colors hover:text-primary";

const PANEL_LEAF_CLASS =
  "block break-words text-sm text-muted-foreground transition-colors hover:text-foreground";

/** `{ slug, origin }` while a panel is open: how it was opened decides whether leaving closes it. */
type OpenPanel = { slug: string; origin: "hover" | "click" } | null;

/** Whether a node's subtree holds `slug`. The pathname is only known here, on the client, and
 * `src/ui` imports only view types from `@/lib` (ARCHITECTURE §10.3), so the walk lives here. */
function containsSlug(node: CategoryNavNode, slug: string): boolean {
  return node.slug === slug || node.children.some((child) => containsSlug(child, slug));
}

/** The slug of the top-level category the current page is in, from `/categories/<slug>`. */
function currentTopSlug(categories: CategoryNavNode[], pathname: string): string | null {
  const match = /^\/categories\/([^/]+)\/?$/.exec(pathname);
  const slug = match?.[1];
  if (slug === undefined) return null;
  const top = categories.find((node) => containsSlug(node, slug));
  return top?.slug ?? null;
}

/** A category link with its product count after the name (counts in `muted-foreground`). */
function CategoryLink({
  node,
  pathname,
  onClose,
  className,
}: {
  node: CategoryNavNode;
  pathname: string;
  onClose: () => void;
  className: string;
}) {
  const current = pathname === node.href;
  return (
    <Link
      href={node.href}
      onClick={onClose}
      aria-current={current ? "page" : undefined}
      className={cn(className, current && "text-primary")}
    >
      {/* A real space, so the accessible name reads "Индүү 6", not "Индүү6". */}
      {node.name}{" "}
      <span className="ml-1 font-normal text-muted-foreground tabular-nums">
        {node.productCount}
      </span>
    </Link>
  );
}

/** One column of the panel: the child as a heading link, then at most nine of its children. */
function CategoryCell({
  node,
  pathname,
  onClose,
}: {
  node: CategoryNavNode;
  pathname: string;
  onClose: () => void;
}) {
  const t = useTranslations("nav");
  const overflow = node.children.length > MAX_CELL_LINKS + 1;
  const visible = overflow ? node.children.slice(0, MAX_CELL_LINKS) : node.children;

  return (
    <div className="min-w-0">
      <CategoryLink
        node={node}
        pathname={pathname}
        onClose={onClose}
        className={PANEL_HEADING_CLASS}
      />
      {visible.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {visible.map((child) => (
            <li key={child.slug}>
              <CategoryLink
                node={child}
                pathname={pathname}
                onClose={onClose}
                className={PANEL_LEAF_CLASS}
              />
            </li>
          ))}
          {overflow ? (
            <li>
              <Link
                href={node.href}
                onClick={onClose}
                className="block text-sm text-primary hover:underline"
              >
                <span className="sr-only">{t("viewAllScope", { label: node.name })}</span>{" "}
                {t("viewAll")}
              </Link>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}

/** The full-width panel of one top-level category, inside its `li` but positioned by the header. */
function CategoryPanel({
  node,
  panelId,
  pathname,
  onClose,
}: {
  node: CategoryNavNode;
  panelId: string;
  pathname: string;
  onClose: () => void;
}) {
  const t = useTranslations("nav");
  return (
    <div
      id={panelId}
      className="absolute inset-x-0 top-full z-50 border-b border-border bg-background shadow-elevated"
    >
      <div className="container-nav py-6">
        {/* The category's name is a hidden prefix, not an aria-label, so the accessible name
            still holds the visible text and count (WCAG 2.5.3, axe label-content-name). */}
        <Link
          href={node.href}
          onClick={onClose}
          className="inline-flex items-center text-sm font-semibold text-primary hover:underline"
        >
          <span className="sr-only">{t("viewAllScope", { label: node.name })}</span> {t("viewAll")}{" "}
          <span className="ml-1 font-normal text-muted-foreground tabular-nums">
            {node.productCount}
          </span>
          <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
        </Link>
        {node.children.length > 0 ? (
          <div className="mt-5 grid grid-cols-4 gap-x-8 gap-y-6 xl:grid-cols-5">
            {node.children.map((child) => (
              <CategoryCell key={child.slug} node={child} pathname={pathname} onClose={onClose} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The desktop nav: "Бүх бүтээгдэхүүн" first, then the published category tree's top level. One
 * panel is open at a time, by click or by a mouse resting on the trigger; the top-level item the
 * current page belongs to is marked (`data-current`, green underline).
 */
export function NavLinksDesktop({ categories }: { categories: CategoryNavNode[] }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState<OpenPanel>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const topSlug = currentTopSlug(categories, pathname);

  const clearTimers = useCallback(() => {
    if (openTimer.current !== null) clearTimeout(openTimer.current);
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  // Every state change clears the pending open/close timers; unmount clears them too.
  const updateOpen = useCallback(
    (next: OpenPanel) => {
      clearTimers();
      setOpen(next);
    },
    [clearTimers],
  );

  useEffect(() => clearTimers, [clearTimers]);

  // A navigation closes the panel (the page under it changes anyway).
  // biome-ignore lint/correctness/useExhaustiveDependencies: the pathname is an intentional reset trigger, not a value the effect reads
  useEffect(() => {
    updateOpen(null);
  }, [pathname, updateOpen]);

  const close = useCallback(() => updateOpen(null), [updateOpen]);

  // Escape closes the open panel and focuses its trigger; a press outside it closes too.
  useEffect(() => {
    if (open === null) return;
    const { slug } = open;
    const onPointerDown = (event: MouseEvent) => {
      const item = itemRefs.current.get(slug);
      if (item && !item.contains(event.target as Node)) updateOpen(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      updateOpen(null);
      triggerRefs.current.get(slug)?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, updateOpen]);

  const handlePointerEnter = (event: React.PointerEvent<HTMLLIElement>, slug: string) => {
    if (event.pointerType !== "mouse") return;
    clearTimers();
    if (open === null) {
      openTimer.current = setTimeout(() => updateOpen({ slug, origin: "hover" }), HOVER_OPEN_MS);
    } else if (open.slug !== slug) {
      updateOpen({ slug, origin: "hover" });
    }
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLLIElement>, slug: string) => {
    if (event.pointerType !== "mouse") return;
    clearTimers();
    if (open === null || open.slug !== slug || open.origin !== "hover") return;
    closeTimer.current = setTimeout(() => updateOpen(null), HOVER_CLOSE_MS);
  };

  const handleBlur = (event: React.FocusEvent<HTMLLIElement>, slug: string) => {
    if (open === null || open.slug !== slug) return;
    // Only focus moving to another element outside closes it. A null target is a click on
    // something unfocusable (maybe inside the panel); the outside `mousedown` handles clicks.
    const next = event.relatedTarget;
    if (next === null || event.currentTarget.contains(next as Node)) return;
    updateOpen(null);
  };

  const handleClick = (slug: string) => {
    if (open === null || open.slug !== slug) {
      updateOpen({ slug, origin: "click" });
    } else {
      // A click on a panel opened by hover pins it; a second click closes it.
      updateOpen(open.origin === "hover" ? { slug, origin: "click" } : null);
    }
  };

  return (
    <ul className="flex gap-6 overflow-x-auto">
      <li>
        <Link
          href="/products"
          aria-current={pathname === "/products" ? "page" : undefined}
          className={cn(
            TOP_LEVEL_CLASS,
            pathname === "/products" && "border-primary text-foreground",
          )}
        >
          {t("allProducts")}
        </Link>
      </li>
      {categories.map((node) => {
        const panelId = `nav-panel-${node.slug}`;
        const isOpen = open?.slug === node.slug;
        const isCurrent = node.slug === topSlug;
        const triggerClass = cn(
          TOP_LEVEL_CLASS,
          (isOpen || isCurrent) && "text-foreground",
          isCurrent && "border-primary",
        );

        return (
          <li
            key={node.slug}
            data-current={isCurrent ? "true" : undefined}
            ref={(element) => {
              if (element) itemRefs.current.set(node.slug, element);
              else itemRefs.current.delete(node.slug);
            }}
            onPointerEnter={(event) => handlePointerEnter(event, node.slug)}
            onPointerLeave={(event) => handlePointerLeave(event, node.slug)}
            onBlur={(event) => handleBlur(event, node.slug)}
          >
            {node.children.length > 0 ? (
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => handleClick(node.slug)}
                ref={(element) => {
                  if (element) triggerRefs.current.set(node.slug, element);
                  else triggerRefs.current.delete(node.slug);
                }}
                className={triggerClass}
              >
                {node.name}
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 motion-safe:transition-transform",
                    isOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>
            ) : (
              <Link
                href={node.href}
                aria-current={pathname === node.href ? "page" : undefined}
                className={triggerClass}
              >
                {node.name}
              </Link>
            )}
            {isOpen ? (
              <CategoryPanel node={node} panelId={panelId} pathname={pathname} onClose={close} />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
