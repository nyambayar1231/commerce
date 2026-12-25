"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { CategoryNavNode } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

const TOP_ITEM_CLASS =
  "inline-flex h-11 shrink-0 items-center gap-1 whitespace-nowrap border-b-2 text-sm font-medium transition-colors duration-fast focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

type OpenPanel = { slug: string; origin: "click" | "hover" };

function containsSlug(category: CategoryNavNode, slug: string): boolean {
  if (category.slug === slug) return true;
  return category.children.some((child) => containsSlug(child, slug));
}

/** The top-level category whose subtree holds `slug`, if any. */
function topCategorySlug(categories: CategoryNavNode[], slug: string | null): string | null {
  if (slug === null) return null;
  for (const category of categories) {
    if (containsSlug(category, slug)) return category.slug;
  }
  return null;
}

function slugFromPathname(pathname: string): string | null {
  const prefix = "/categories/";
  if (!pathname.startsWith(prefix)) return null;
  const slug = pathname.slice(prefix.length).split("/")[0];
  return slug ? decodeURIComponent(slug) : null;
}

/** Desktop category navigation with one hover-or-click disclosure panel at a time. */
export function NavLinksDesktop({ categories }: { categories: CategoryNavNode[] }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState<OpenPanel | null>(null);

  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const panelRef = useRef<HTMLDivElement | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearOpenTimer = () => {
    if (openTimer.current !== null) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  };
  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const clearTimers = () => {
    clearOpenTimer();
    clearCloseTimer();
  };

  const closePanel = () => {
    clearTimers();
    setOpen(null);
  };

  const currentPath = pathname ?? "";
  const currentTopSlug = topCategorySlug(categories, slugFromPathname(currentPath));
  const openCategory =
    open === null
      ? undefined
      : categories.find((category) => category.slug === open.slug && category.children.length > 0);

  // Navigation, or any change of the open panel, discards pending hover work.
  // biome-ignore lint/correctness/useExhaustiveDependencies: open and pathname are intentional reset triggers; timers live in refs.
  useEffect(() => {
    clearTimers();
    return clearTimers;
  }, [open, pathname]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: closing on pathname changes is the intended trigger.
  useEffect(() => {
    setOpen(null);
  }, [pathname]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: clearTimers only touches timers in refs; open changes re-attach the listeners.
  useEffect(() => {
    const current = open;
    if (current === null) return;
    const slug = current.slug;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      clearTimers();
      triggerRefs.current.get(slug)?.focus();
      setOpen(null);
    };
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Node) {
        const item = itemRefs.current.get(slug);
        if (item?.contains(target)) return;
        if (panelRef.current?.contains(target)) return;
      }
      clearTimers();
      setOpen(null);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open]);

  const handleItemPointerOver = (slug: string) => (event: React.PointerEvent<HTMLLIElement>) => {
    if (event.pointerType !== "mouse") return;
    const related = event.relatedTarget as Node | null;
    if (related !== null && event.currentTarget.contains(related)) return;

    clearCloseTimer();
    if (open?.slug === slug) {
      clearOpenTimer();
      return;
    }

    clearOpenTimer();
    if (open !== null) {
      setOpen({ slug, origin: "hover" });
      return;
    }
    openTimer.current = setTimeout(() => {
      openTimer.current = null;
      setOpen({ slug, origin: "hover" });
    }, 300);
  };

  const handleItemPointerOut = (slug: string) => (event: React.PointerEvent<HTMLLIElement>) => {
    if (event.pointerType !== "mouse") return;
    const related = event.relatedTarget as Node | null;
    if (related !== null && event.currentTarget.contains(related)) return;

    clearOpenTimer();
    if (open?.slug === slug && open.origin === "hover") {
      clearCloseTimer();
      closeTimer.current = setTimeout(() => {
        closeTimer.current = null;
        setOpen((current) =>
          current !== null && current.slug === slug && current.origin === "hover" ? null : current,
        );
      }, 300);
    }
  };

  const handlePanelPointerOver = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const related = event.relatedTarget as Node | null;
    if (related !== null && event.currentTarget.contains(related)) return;
    clearTimers();
  };

  const handlePanelPointerOut = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const related = event.relatedTarget as Node | null;
    if (related !== null && event.currentTarget.contains(related)) return;
    if (open === null || open.origin !== "hover") return;
    clearCloseTimer();
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      setOpen((current) => (current !== null && current.origin === "hover" ? null : current));
    }, 300);
  };

  const handleTriggerClick = (slug: string) => {
    clearTimers();
    if (open?.slug === slug) {
      setOpen(open.origin === "hover" ? { slug, origin: "click" } : null);
      return;
    }
    setOpen({ slug, origin: "click" });
  };

  const handleItemBlur = (slug: string) => (event: React.FocusEvent<HTMLLIElement>) => {
    if (open?.slug !== slug) return;
    const next = event.relatedTarget as Node | null;
    if (next === null) return;
    const item = itemRefs.current.get(slug);
    if (item?.contains(next)) return;
    if (panelRef.current?.contains(next)) return;
    closePanel();
  };

  const topClass = (active: boolean) =>
    cn(
      TOP_ITEM_CLASS,
      active
        ? "border-primary text-foreground"
        : "border-transparent text-muted-foreground hover:text-foreground",
    );

  const isProductsCurrent = currentPath === "/products";

  return (
    <>
      <ul className="flex items-center gap-6 overflow-x-auto lg:overflow-visible">
        <li className="shrink-0">
          <Link
            href="/products"
            aria-current={isProductsCurrent ? "page" : undefined}
            onClick={closePanel}
            className={topClass(isProductsCurrent)}
          >
            {t("allProducts")}
          </Link>
        </li>

        {categories.map((category) => {
          const hasChildren = category.children.length > 0;
          const isCurrentScope = currentTopSlug === category.slug;
          const isOpen = open?.slug === category.slug;
          const exactCurrent = currentPath === category.href;
          const active = isOpen || isCurrentScope;

          return (
            <li
              key={category.slug}
              data-current={isCurrentScope ? "true" : undefined}
              ref={(element) => {
                if (element === null) itemRefs.current.delete(category.slug);
                else itemRefs.current.set(category.slug, element);
              }}
              onPointerOver={handleItemPointerOver(category.slug)}
              onPointerOut={handleItemPointerOut(category.slug)}
              onBlur={handleItemBlur(category.slug)}
              className="shrink-0"
            >
              {hasChildren ? (
                <button
                  ref={(element) => {
                    if (element === null) triggerRefs.current.delete(category.slug);
                    else triggerRefs.current.set(category.slug, element);
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`nav-panel-${category.slug}`}
                  onClick={() => handleTriggerClick(category.slug)}
                  className={topClass(active)}
                >
                  {category.name}
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 transition-transform motion-reduce:transition-none",
                      isOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <Link
                  href={category.href}
                  aria-current={exactCurrent ? "page" : undefined}
                  onClick={closePanel}
                  className={topClass(active)}
                >
                  {category.name}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      {openCategory !== undefined ? (
        <div
          ref={panelRef}
          id={`nav-panel-${openCategory.slug}`}
          onPointerOver={handlePanelPointerOver}
          onPointerOut={handlePanelPointerOut}
          className="absolute inset-x-0 top-full z-50 border-b border-border bg-background shadow-elevated"
        >
          <div className="container-nav py-6">
            <Link
              href={openCategory.href}
              aria-current={currentPath === openCategory.href ? "page" : undefined}
              onClick={closePanel}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              <span className="sr-only">{t("viewAllScope", { label: openCategory.name })}</span>{" "}
              {t("viewAll")}{" "}
              <span className="pl-0.5 font-normal text-muted-foreground tabular-nums">
                {openCategory.productCount}
              </span>
              <ArrowRight className="size-6" aria-hidden="true" />
            </Link>

            {openCategory.children.length > 0 ? (
              <div className="mt-5 grid grid-cols-4 gap-x-8 gap-y-6 xl:grid-cols-5">
                {openCategory.children.map((child) => {
                  const childCurrent = currentPath === child.href;
                  const visibleGrandchildren =
                    child.children.length > 10 ? child.children.slice(0, 9) : child.children;
                  const showAllChildren = child.children.length > 10;

                  return (
                    <div key={child.slug}>
                      <h3 className="text-sm font-semibold">
                        <Link
                          href={child.href}
                          aria-current={childCurrent ? "page" : undefined}
                          onClick={closePanel}
                          className={cn(
                            "break-words text-sm font-semibold transition-colors duration-fast hover:text-primary",
                            childCurrent ? "text-primary" : "text-foreground",
                          )}
                        >
                          {child.name}{" "}
                          <span className="pl-0.5 font-normal text-muted-foreground tabular-nums">
                            {child.productCount}
                          </span>
                        </Link>
                      </h3>

                      {child.children.length > 0 ? (
                        <ul className="mt-2 flex list-disc flex-col gap-2 pl-4">
                          {visibleGrandchildren.map((grandchild) => {
                            const grandchildCurrent = currentPath === grandchild.href;
                            return (
                              <li key={grandchild.slug}>
                                <Link
                                  href={grandchild.href}
                                  aria-current={grandchildCurrent ? "page" : undefined}
                                  onClick={closePanel}
                                  className={cn(
                                    "block break-words text-sm transition-colors duration-fast",
                                    grandchildCurrent
                                      ? "text-primary"
                                      : "text-muted-foreground hover:text-foreground",
                                  )}
                                >
                                  {grandchild.name}{" "}
                                  <span className="pl-0.5 font-normal text-muted-foreground tabular-nums">
                                    {grandchild.productCount}
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                          {showAllChildren ? (
                            <li>
                              <Link
                                href={child.href}
                                onClick={closePanel}
                                className="inline-block break-words text-sm font-medium text-primary underline-offset-4 hover:underline"
                              >
                                <span className="sr-only">
                                  {t("viewAllScope", { label: child.name })}
                                </span>{" "}
                                {t("viewAll")}
                              </Link>
                            </li>
                          ) : null}
                        </ul>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
