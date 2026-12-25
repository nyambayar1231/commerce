import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { MenuItemView } from "@/lib/content/types";

const FOOTER_LINK_CLASS =
  "inline-flex min-h-8 items-center break-words text-sm text-white/75 transition-colors duration-fast hover:text-white";

/** The footer menu as one column per top-level item. */
export function FooterMenuColumns({ items }: { items: MenuItemView[] }) {
  if (items.length === 0) return null;

  return (
    <>
      {items.map((item) => (
        <div key={item.id}>
          <h3 className="mb-4 text-sm font-bold text-white">{item.name}</h3>
          <ul className="flex flex-col gap-3">
            {item.children.map((child) => (
              <li key={child.id}>
                {child.external ? (
                  <a
                    href={child.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={FOOTER_LINK_CLASS}
                  >
                    {child.name}
                  </a>
                ) : (
                  <Link href={child.href} prefetch={false} className={FOOTER_LINK_CLASS}>
                    {child.name}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

/** The dark footer band: shop mark, slogan, menu columns and copyright. */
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
            className="block w-fit font-display text-4xl font-black break-words md:text-6xl [&_[aria-hidden]]:text-white/20 [&_[aria-hidden]]:fill-white/20 [&_svg_ellipse]:fill-white/20"
          >
            {shopName}
          </Link>

          <p className="mt-4 text-base text-white/75 md:text-lg">
            {t("heroLine1")} {t("heroLine2")}
          </p>

          <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-4 lg:gap-12">{menu}</div>

          <div className="mt-12 flex flex-col-reverse items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="text-xs text-white/70">{copyright}</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
