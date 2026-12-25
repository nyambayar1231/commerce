import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  type CartLoad,
  isCartUnavailable,
  type RemoveLineAction,
  type UpdateLineAction,
} from "@/lib/cart/types";
import { CartMessage } from "./cart-empty";
import { CartLineList } from "./cart-line-list";

interface CartPageContentProps {
  cart: CartLoad;
  updateLine: UpdateLineAction;
  removeLine: RemoveLineAction;
}

export function CartPageContent({ cart, updateLine, removeLine }: CartPageContentProps) {
  const t = useTranslations("cart");
  const title = <h1 className="mt-8 text-h1 text-balance text-foreground">{t("title")}</h1>;

  if (isCartUnavailable(cart) || !cart?.lines.length) {
    return (
      <>
        {title}
        <div className="mt-8 min-h-64">
          <CartMessage kind={isCartUnavailable(cart) ? "unavailable" : "empty"} />
        </div>
      </>
    );
  }

  return (
    <>
      {title}
      <div className="mt-12">
        <CartLineList
          variant="page"
          lines={cart.lines}
          updateLine={updateLine}
          removeLine={removeLine}
        />
      </div>
      <div className="mt-12 flex items-center justify-between gap-2 rounded-card border border-border bg-muted px-4 py-4">
        <div>
          <p className="font-semibold text-foreground">{t("subtotal")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("shippingNote")}</p>
        </div>
        <p className="font-bold text-foreground tabular-nums">{cart.subtotal}</p>
      </div>
      <div className="mt-10 text-center">
        <Button asChild size="lg" className="w-full sm:w-1/3">
          <Link href="/checkout">{t("checkout")}</Link>
        </Button>
      </div>
    </>
  );
}
