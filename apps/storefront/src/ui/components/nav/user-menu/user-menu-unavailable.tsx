import { UserIcon } from "lucide-react";
import { useTranslations } from "next-intl";

/** Shown when the API cannot answer whether the shopper is signed in. */
export function UserMenuUnavailable() {
  const t = useTranslations("userMenu");

  return (
    <span
      role="img"
      title={t("unavailableTitle")}
      aria-label={t("unavailableLabel")}
      className="inline-flex size-10 items-center justify-center text-muted-foreground"
    >
      <UserIcon className="size-5" aria-hidden="true" />
    </span>
  );
}
