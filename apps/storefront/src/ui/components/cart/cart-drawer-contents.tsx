"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  type CartLoad,
  isCartUnavailable,
  type RemoveLineAction,
  type UpdateLineAction,
} from "@/lib/cart/types";
import { useCartUI } from "./cart-context";
import { CartMessage } from "./cart-empty";
import { CartLineList } from "./cart-line-list";

interface CartDrawerContentsProps {
  cart: CartLoad;
  updateLine: UpdateLineAction;
  removeLine: RemoveLineAction;
}

/** Inside the drawer: the lines, the subtotal and the two ways on; or why there are none. */
export function CartDrawerContents({ cart, updateLine, removeLine }: CartDrawerContentsProps) {
  const t = useTranslations("cart");
  const { close } = useCartUI();

  if (isCartUnavailable(cart) || !cart?.lines.length) {
    return (
      <div className="min-h-0 flex-1 overflow-y-auto">
        <CartMessage kind={isCartUnavailable(cart) ? "unavailable" : "empty"} />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <CartLineList
          variant="drawer"
          lines={cart.lines}
          updateLine={updateLine}
          removeLine={removeLine}
        />
      </div>
      <footer className="border-t border-border bg-background">
        <p className="flex justify-between px-6 py-4 font-semibold">
          {t("subtotal")} <span className="font-bold tabular-nums">{cart.subtotal}</span>
        </p>
        <div className="flex flex-col gap-3 px-6 pb-6">
          <Button asChild size="lg" className="group w-full">
            <Link href="/checkout" onClick={close}>
              {t("checkout")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full">
            <Link href="/cart" onClick={close}>
              {t("viewCart")}
            </Link>
          </Button>
        </div>
      </footer>
    </>
  );
}
