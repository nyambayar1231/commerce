import { useTranslations } from "next-intl";

export function AccountUnavailable() {
  const t = useTranslations("account.unavailable");

  return (
    <section className="container-content pt-8 pb-24">
      <div className="mx-auto my-16 max-w-md text-center">
        <h1 className="text-h1">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("body")}</p>
      </div>
    </section>
  );
}

export function AccountLoadFailed({ title }: { title: string }) {
  const t = useTranslations("account");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1">{title}</h1>
      <div
        role="alert"
        className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground"
      >
        {t("loadFailed")}
      </div>
    </div>
  );
}
