"use client";

import { ShoppingBag, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef } from "react";
import { useCartUI } from "./cart-context";

const TITLE_ID = "cart-drawer-title";

/**
 * The cart as a sheet on the right. A native modal `<dialog>` keeps focus inside, closes on Escape
 * and gives focus back to whatever opened it, all without a library.
 */
export function CartDrawer({ itemCount, children }: { itemCount: number; children: ReactNode }) {
  const t = useTranslations("cart");
  const { isOpen, close } = useCartUI();
  const sheet = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = sheet.current;
    if (!dialog || dialog.open === isOpen) return;
    if (isOpen) dialog.showModal();
    else dialog.close();
  }, [isOpen]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the click only catches the backdrop; Escape is the dialog's own.
    <dialog
      ref={sheet}
      aria-labelledby={TITLE_ID}
      // The browser can close the dialog by itself (Escape), so the state follows its event.
      onClose={close}
      // The content covers the whole box: a click on the dialog itself was on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-md overflow-hidden rounded-l-card border-0 bg-background p-0 text-foreground backdrop:bg-foreground/50"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <ShoppingBag aria-hidden="true" className="size-5" />
            <h2 id={TITLE_ID} className="text-lg font-semibold">
              {t("drawerTitle")}
            </h2>
            {itemCount > 0 && (
              <span className="text-sm text-muted-foreground">
                ({t("itemCount", { count: itemCount })})
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label={t("close")}
            onClick={close}
            className="inline-flex size-11 items-center justify-center rounded-button outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
