"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import type {
  CartErrorKey,
  CartLineView,
  RemoveLineAction,
  UpdateLineAction,
} from "@/lib/cart/types";
import { cn } from "@/lib/utils";
import { useCartUI } from "./cart-context";
import { LineThumbnail } from "./line-thumbnail";
import { QuantityControl } from "./quantity-control";

interface LineActions {
  updateLine: UpdateLineAction;
  removeLine: RemoveLineAction;
  /** `drawer`: narrow rows; `page`: bigger pictures and the unit price. */
  variant: "drawer" | "page";
}

interface CartLineListProps extends LineActions {
  lines: CartLineView[];
}

export function CartLineList({ lines, ...actions }: CartLineListProps) {
  return (
    <ul
      data-testid="CartProductList"
      className={cn(
        "divide-y divide-border",
        actions.variant === "page" && "border-y border-border",
      )}
    >
      {lines.map((line) => (
        <CartLine key={line.id} line={line} {...actions} />
      ))}
    </ul>
  );
}

function CartLine({ line, updateLine, removeLine, variant }: LineActions & { line: CartLineView }) {
  const t = useTranslations("cart");
  const { close } = useCartUI();
  const errorId = useId();
  const [removing, startRemoving] = useTransition();
  const [error, setError] = useState<CartErrorKey | null>(null);
  const onPage = variant === "page";

  // The row stays until the server's refresh takes it away: a failed removal has nothing to undo.
  function remove() {
    setError(null);
    startRemoving(async () => {
      const result = await removeLine(line.id);
      if (result.status === "error") setError(result.message ?? "generic");
    });
  }

  return (
    <li className={cn("flex gap-4 py-4", !onPage && "px-6")}>
      {/* The name below links to the same page, so this one is for the pointer only. */}
      <Link href={line.href} onClick={close} tabIndex={-1} aria-hidden="true" className="shrink-0">
        <LineThumbnail
          image={line.image}
          productName={line.productName}
          className={onPage ? "size-24 sm:size-32" : "size-20"}
        />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 text-sm">
            <Link
              href={line.href}
              onClick={close}
              className="line-clamp-2 font-medium text-foreground hover:text-primary"
            >
              {line.productName}
            </Link>
            {line.variantName && (
              <p className="mt-1 text-muted-foreground">
                {t("variant", { name: line.variantName })}
              </p>
            )}
            {onPage && <p className="mt-1 tabular-nums">{line.unitPrice}</p>}
          </div>
          <button
            type="button"
            aria-describedby={errorId}
            disabled={removing}
            onClick={remove}
            className="-mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-button text-muted-foreground outline-hidden transition-colors hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 aria-hidden="true" className="size-5" />
            <span className="sr-only">{t("remove", { name: line.productName })}</span>
          </button>
        </div>
        <p id={errorId} role="status" aria-live="polite" className="text-sm text-destructive">
          {error && t(`errors.${error}`)}
        </p>
        <div className="mt-3 flex items-start justify-between gap-2">
          <QuantityControl
            lineId={line.id}
            name={line.productName}
            quantity={line.quantity}
            maxQuantity={line.maxQuantity}
            updateLine={updateLine}
          />
          <p className="pt-2 text-sm font-bold tabular-nums">{line.totalPrice}</p>
        </div>
      </div>
    </li>
  );
}
