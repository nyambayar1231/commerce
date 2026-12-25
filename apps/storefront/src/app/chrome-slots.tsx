import "server-only";

import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { logout } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/current-user";
import { removeLine, updateLine } from "@/lib/cart/actions";
import { getCart } from "@/lib/cart/cart";
import { isCartUnavailable } from "@/lib/cart/types";
import { getCategoryTree } from "@/lib/catalog/categories";
import { getMenu } from "@/lib/content/menus";
import { getShop } from "@/lib/content/shop";
import { Logo } from "@/ui/brand/logo";
import artwork from "@/ui/brand/logo.json";
import { CartButton } from "@/ui/components/cart/cart-button";
import { CartDrawer } from "@/ui/components/cart/cart-drawer";
import { CartDrawerContents } from "@/ui/components/cart/cart-drawer-contents";
import { FooterMenuColumns } from "@/ui/components/footer";
import { BottomBarLink } from "@/ui/components/nav/bottom-bar";
import { NavLinksDesktop } from "@/ui/components/nav/nav-links-desktop";
import { UserMenu } from "@/ui/components/nav/user-menu/user-menu";
import { UserMenuLoginLink } from "@/ui/components/nav/user-menu/user-menu-login-link";
import { UserMenuUnavailable } from "@/ui/components/nav/user-menu/user-menu-unavailable";

// Each slot reads runtime data, so it is always rendered inside Suspense with a same-size
// fallback to prevent layout shift.

function cartQuantity(cart: Awaited<ReturnType<typeof getCart>>): number {
  return cart !== null && !isCartUnavailable(cart) ? cart.quantity : 0;
}

export async function ShopNameSlot() {
  const shop = await getShop();
  if (shop.name === artwork.shopName) {
    return <Logo name={shop.name} className="h-[1.8em]" />;
  }
  return <>{shop.name}</>;
}

export function ShopNameSkeleton() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-[1.8em] w-[7.1em] animate-pulse rounded bg-muted align-middle"
    />
  );
}

export async function NavSlot() {
  const categories = await getCategoryTree();
  return <NavLinksDesktop categories={categories} />;
}

export function NavSlotSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-6">
      <span className="h-4 w-16 animate-pulse rounded bg-muted" />
      <span className="h-4 w-12 animate-pulse rounded bg-muted" />
      <span className="h-4 w-8 animate-pulse rounded bg-muted" />
    </div>
  );
}

export function BottomBarHomeSlot() {
  return <BottomBarLink tab="home" />;
}

export async function BottomBarCartSlot() {
  const cart = await getCart();
  return <BottomBarLink tab="cart" count={cartQuantity(cart)} />;
}

export async function BottomBarAccountSlot() {
  const user = await getCurrentUser();
  return <BottomBarLink tab="account" signedIn={user.status === "authenticated"} />;
}

export function BottomBarTabSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full flex-col items-center justify-center gap-0.5"
    >
      <span className="size-6 animate-pulse rounded bg-muted" />
      <span className="h-3 w-8 animate-pulse rounded bg-muted" />
    </div>
  );
}

export async function FooterMenuSlot() {
  const items = await getMenu("footer");
  return <FooterMenuColumns items={items} />;
}

const FOOTER_MENU_PLACEHOLDERS = ["one", "two", "three"] as const;

export function FooterMenuSkeleton() {
  return (
    <>
      {FOOTER_MENU_PLACEHOLDERS.map((placeholder) => (
        <div key={placeholder} aria-hidden="true" className="flex flex-col gap-4">
          <span className="h-4 w-20 animate-pulse rounded bg-white/20" />
          <div className="flex flex-col gap-3">
            <span className="h-4 w-24 animate-pulse rounded bg-white/10" />
            <span className="h-4 w-16 animate-pulse rounded bg-white/10" />
          </div>
        </div>
      ))}
    </>
  );
}

export async function UserMenuSlot() {
  const user = await getCurrentUser();
  if (user.status === "authenticated") {
    return <UserMenu user={user.user} logoutAction={logout} />;
  }
  if (user.status === "unavailable") return <UserMenuUnavailable />;
  return <UserMenuLoginLink />;
}

export function UserMenuSkeleton() {
  return <div aria-hidden="true" className="h-10 w-24 animate-pulse rounded-md bg-muted" />;
}

export async function CartButtonSlot() {
  const cart = await getCart();
  return <CartButton count={cartQuantity(cart)} />;
}

export async function CartDrawerSlot() {
  const cart = await getCart();
  return (
    <CartDrawer itemCount={cartQuantity(cart)}>
      <CartDrawerContents cart={cart} updateLine={updateLine} removeLine={removeLine} />
    </CartDrawer>
  );
}

export async function CopyrightSlot() {
  await connection();
  const year = new Date().getFullYear();
  const [t, shop] = await Promise.all([getTranslations("footer"), getShop()]);
  return t("copyright", { year, shopName: shop.name });
}
