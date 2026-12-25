"use client";

import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCartUI } from "./cart-context";

const MAX_SHOWN = 9;

/** The header's cart button: opens the drawer and shows how many items are in the cart. */
export function CartButton({ count }: { count: number }) {
  const t = useTranslations("nav");
  const { open } = useCartUI();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      data-testid="CartNavItem"
      onClick={open}
      className="relative inline-flex size-11 items-center justify-center rounded-button outline-hidden transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span className="sr-only">{t("cartButton", { count })}</span>
      <ShoppingBag aria-hidden="true" className="size-5" />
      {count > 0 && (
        // A new key is a new element, so the pop plays again whenever the count changes.
        <span
          key={count}
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex h-5 min-w-5 animate-cart-badge-pop items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground"
        >
          {count > MAX_SHOWN ? `${MAX_SHOWN}+` : count}
        </span>
      )}
    </button>
  );
}

/** Holds the button's place in the header while the cart loads. */
export function CartButtonSkeleton() {
  return <div aria-hidden="true" className="size-11 animate-pulse rounded-button bg-muted" />;
}
