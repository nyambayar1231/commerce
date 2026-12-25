"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { CustomerSummary } from "@/lib/auth/types";

const MENU_ITEM_CLASS =
  "block w-full rounded-sm px-2 py-1.5 text-left text-sm text-popover-foreground transition-colors duration-fast hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-hidden";

/** The signed-in shopper's disclosure menu: account links and sign out. */
export function UserMenu({
  user,
  logoutAction,
}: {
  user: CustomerSummary;
  logoutAction: () => Promise<void>;
}) {
  const t = useTranslations("userMenu");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onMouseDown = (event: MouseEvent) => {
      const root = rootRef.current;
      if (root !== null && event.target instanceof Node && root.contains(event.target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const hasBothNames = user.firstName !== "" && user.lastName !== "";
  const fullName = hasBothNames ? `${user.firstName} ${user.lastName}` : null;
  const initials = hasBothNames
    ? `${user.firstName.slice(0, 1)}${user.lastName.slice(0, 1)}`
    : user.email.slice(0, 2);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="user-menu-panel"
        onClick={() => setOpen((current) => !current)}
        className="relative inline-flex size-10 items-center justify-center rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span className="sr-only">{t("open")}</span>
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-xs font-bold uppercase text-foreground"
        >
          {initials}
        </span>
      </button>

      {open ? (
        <div
          id="user-menu-panel"
          className="absolute top-full right-0 z-50 mt-1 w-56 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
        >
          <div className="px-2 py-1.5 text-xs text-muted-foreground">
            {fullName !== null ? (
              <p className="mb-0.5 truncate font-medium text-foreground">{fullName}</p>
            ) : null}
            <p className="truncate">{user.email}</p>
          </div>

          <div className="-mx-1 my-1 h-px bg-border" aria-hidden="true" />

          <Link href="/account" onClick={() => setOpen(false)} className={MENU_ITEM_CLASS}>
            {t("myAccount")}
          </Link>
          <Link href="/account/orders" onClick={() => setOpen(false)} className={MENU_ITEM_CLASS}>
            {t("myOrders")}
          </Link>

          <div className="-mx-1 my-1 h-px bg-border" aria-hidden="true" />

          <form action={logoutAction}>
            <button type="submit" className={MENU_ITEM_CLASS}>
              {t("signOut")}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
