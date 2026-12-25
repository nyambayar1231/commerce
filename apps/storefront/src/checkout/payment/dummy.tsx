import { FlaskConical } from "lucide-react";
import { useTranslations } from "next-intl";

/** The dummy gateway's notice: no card fields, and no money is taken. */
export function DummyPayment() {
  const t = useTranslations("checkout.payment");
  return (
    <div className="space-y-3">
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          <span className="text-foreground">{t("providers.dummy")}</span>
          {" · "}
          {t("testNotice")}
        </span>
      </p>
    </div>
  );
}
