"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

// Whether the cart drawer is open, and nothing else: what is in the cart comes from the server.

interface CartUI {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const CLOSED: CartUI = { isOpen: false, open: () => {}, close: () => {} };

const CartUIContext = createContext<CartUI>(CLOSED);

export function CartUIProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo<CartUI>(
    () => ({ isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) }),
    [isOpen],
  );
  return <CartUIContext value={value}>{children}</CartUIContext>;
}

/** The drawer's state; outside a provider it is closed and its functions do nothing. */
export function useCartUI(): CartUI {
  return useContext(CartUIContext);
}
