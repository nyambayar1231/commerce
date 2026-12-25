import { ShoppingBag, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/** Centred status card for an empty checkout or an unavailable API. */
export function CheckoutMessage({ kind }: { kind: "empty" | "unavailable" }) {
  const t = useTranslations(kind === "empty" ? "checkout.empty" : "checkout.unavailable");
  const href = kind === "empty" ? "/products" : "/";

  return (
    <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-border bg-card p-8 text-center shadow-xs">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-muted">
          <ShoppingCart className="size-8 text-muted-foreground" aria-hidden="true" />
        </div>
        <h1 className="mb-2 text-xl font-semibold text-foreground">{t("title")}</h1>
        <p className="mb-8 text-muted-foreground">{t("body")}</p>
        <Button asChild size="lg" className="w-full">
          <Link href={href}>
            <ShoppingBag className="size-4" aria-hidden="true" />
            {t("action")}
          </Link>
        </Button>
      </div>
    </section>
  );
}
