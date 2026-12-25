"use client";

import { type LucideIcon, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useOptimistic, useState, useTransition } from "react";
import type { CartErrorKey, UpdateLineAction } from "@/lib/cart/types";

interface QuantityControlProps {
  lineId: string;
  /** The product's name, for the buttons' labels. */
  name: string;
  quantity: number;
  /** The stock left; null when it is not tracked. */
  maxQuantity: number | null;
  updateLine: UpdateLineAction;
}

/**
 * A line's − and +. The new number shows at once; if the server refuses it, the old one comes back
 * with the reason underneath.
 */
export function QuantityControl({
  lineId,
  name,
  quantity,
  maxQuantity,
  updateLine,
}: QuantityControlProps) {
  const t = useTranslations("cart");
  const errorId = useId();
  const [shown, setShown] = useOptimistic(quantity);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<CartErrorKey | null>(null);

  function change(next: number) {
    if (pending) return;
    setError(null);
    startTransition(async () => {
      setShown(next);
      const result = await updateLine(lineId, next);
      if (result.status === "error") setError(result.message ?? "generic");
    });
  }

  return (
    <div className="min-w-0">
      <fieldset
        aria-describedby={errorId}
        className="inline-flex min-w-0 items-center overflow-hidden rounded-button border border-input"
      >
        <legend className="sr-only">{t("quantity", { name })}</legend>
        <StepButton
          icon={Minus}
          label={t("decrease", { name })}
          disabled={pending || shown <= 1}
          onClick={() => change(shown - 1)}
        />
        <span aria-live="off" className="w-9 text-center text-sm font-medium tabular-nums">
          {shown}
        </span>
        <StepButton
          icon={Plus}
          label={t("increase", { name })}
          disabled={pending || (maxQuantity !== null && shown >= maxQuantity)}
          onClick={() => change(shown + 1)}
        />
      </fieldset>
      <p id={errorId} role="status" aria-live="polite" className="mt-1 text-sm text-destructive">
        {error && t(`errors.${error}`)}
      </p>
    </div>
  );
}

function StepButton({
  icon: Icon,
  label,
  disabled,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center outline-hidden transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon aria-hidden="true" className="size-5" />
      <span className="sr-only">{label}</span>
    </button>
  );
}
