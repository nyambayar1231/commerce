import { Home } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FloorShadow } from "@/ui/weightless/floor-shadow";
import { ObjectSprite } from "@/ui/weightless/object-sprite";

/** The 404 content shared by the root and browse layouts. */
export function NotFoundContent() {
  const t = useTranslations("notFound");

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mx-auto w-full max-w-2xl">
        <ObjectSprite kind="toaster" eager className="bob mx-auto size-48" />
        <FloorShadow className="mx-auto mt-3 mb-8 w-28" />
        <h1 className="mb-2 text-balance text-h1 text-foreground">{t("title")}</h1>
        <p className="mb-8 text-muted-foreground">{t("description")}</p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild className="w-full sm:w-auto">
            <Link href="/">
              <Home className="size-4" aria-hidden="true" />
              {t("goHome")}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
