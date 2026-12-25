import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";

/** A plain GET search form, so search works without JavaScript. */
export function SearchBar({ id }: { id: string }) {
  const t = useTranslations("search");

  return (
    <search className="w-full">
      <form action="/search" className="group relative w-full">
        <label
          htmlFor={id}
          className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground transition-colors group-focus-within:text-foreground"
        >
          <SearchIcon className="pointer-events-none size-5" aria-hidden="true" />
          <span className="sr-only">{t("label")}</span>
        </label>
        <Input
          id={id}
          type="text"
          name="q"
          maxLength={100}
          placeholder={t("placeholder")}
          autoComplete="off"
          required
          className="h-12 rounded-button border-0 bg-card pr-4 pl-11 text-base focus-visible:ring-2 focus-visible:ring-ring md:h-11"
        />
      </form>
    </search>
  );
}
