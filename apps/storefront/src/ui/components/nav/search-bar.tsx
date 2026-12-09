// Adapted from saleor-storefront: src/ui/components/nav/components/search-bar.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";

/**
 * The header search form: a plain GET `<form action="/search">` inside a `<search>` landmark
 * (the element is the `role="search"` the brief asks for, and what Biome's `useSemanticElements`
 * requires), so it works without JavaScript (Paper's Server Action is dropped; ARCHITECTURE
 * §10.7 keeps `/search` uncached and out of the sitemap). The field is direction A's grey panel
 * with the magnifier inside: 48px on phones and 44px from `md`, `text-base` so iOS Safari does
 * not zoom on focus. `id` distinguishes the header input from the one inside the mobile menu's
 * dialog.
 */
export function SearchBar({ id }: { id: string }) {
  const t = useTranslations("search");

  return (
    <search>
      <form action="/search" className="group relative w-full">
        <label className="relative block" htmlFor={id}>
          <span className="sr-only">{t("label")}</span>
          <span
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4"
            aria-hidden="true"
          >
            <SearchIcon className="size-5 text-muted-foreground transition-colors group-focus-within:text-foreground" />
          </span>
          <Input
            id={id}
            type="text"
            name="q"
            maxLength={100}
            placeholder={t("placeholder")}
            autoComplete="off"
            required
            className="h-12 rounded-lg border-0 bg-secondary py-0 pl-11 pr-4 text-base focus-visible:ring-2 focus-visible:ring-ring md:h-11"
          />
        </label>
      </form>
    </search>
  );
}
