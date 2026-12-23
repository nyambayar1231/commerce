// Adapted from saleor-storefront: src/ui/components/{footer,footer-menu-columns}.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { MenuItemView } from "@/lib/content/types";

const FOOTER_LINK_CLASS =
  "inline-flex min-h-8 items-center text-sm text-white/75 transition-colors hover:text-white";

/** One footer link: `<Link>` for the shop, a new tab for an external URL. */
function FooterMenuLink({ item }: { item: MenuItemView }) {
  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK_CLASS}>
        {item.name}
      </a>
    );
  }
  return (
    <Link href={item.href} prefetch={false} className={FOOTER_LINK_CLASS}>
      {item.name}
    </Link>
  );
}

/**
 * The `footer` menu's columns (Paper): each top-level item a heading, its children the links
 * under it. An empty menu renders nothing — no columns.
 */
export function FooterMenuColumns({ items }: { items: MenuItemView[] }) {
  if (items.length === 0) return null;
  return (
    <>
      {items.map((item) => (
        <div key={item.id}>
          <h4 className="mb-4 text-sm font-bold text-white">{item.name}</h4>
          <ul className="space-y-3">
            {item.children.map((child) => (
              <li key={child.id}>
                <FooterMenuLink item={child} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

/**
 * Footer frame: the brand's one large moment, a dark panel with the logo and its line, then the
 * footer menu's columns and the copyright. `menu` and `copyright` are fixed-size slots filled by the app layer (they read data).
 */
export function Footer({
  shopName,
  menu,
  copyright,
}: {
  shopName: ReactNode;
  menu: ReactNode;
  copyright: ReactNode;
}) {
  const t = useTranslations("home");
  return (
    <footer className="mt-16 md:mt-24">
      <div className="bg-night text-white">
        <div className="container-wide pt-10 pb-[calc(var(--bottom-bar-height)+1.5rem)] md:pt-14 md:pb-10">
          <Link
            href="/"
            className="block w-fit font-display text-4xl font-black break-words md:text-6xl [&_[aria-hidden]]:bg-white/20"
          >
            {shopName}
          </Link>
          <p className="mt-4 text-white/75 md:text-lg">
            {t("heroLine1")} {t("heroLine2")}
          </p>
          <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-4 lg:gap-12">{menu}</div>
          <div className="mt-12 flex flex-col-reverse items-start justify-between gap-6 sm:flex-row sm:items-center">
            <p className="text-xs text-white/70">{copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
