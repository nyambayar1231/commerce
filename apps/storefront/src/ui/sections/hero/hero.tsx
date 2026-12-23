import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { GravitySwitch } from "@/ui/weightless/gravity-switch";
import { HeroScene } from "@/ui/weightless/hero-scene";

/**
 * The home hero: the shop's slogan, the way into the shop, and a few
 * floating objects beside it with the switch that turns gravity back on. `delivery` is a slot for
 * the delivery line, which reads data.
 */
export function Hero({ delivery }: { delivery: ReactNode }) {
  const t = useTranslations("home");
  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden">
      <div className="container-wide flex min-h-116 flex-col pt-8 md:min-h-112 md:justify-center md:pt-0">
        <HeroScene />
        <div className="relative z-10 md:max-w-[45%]">
          <h1 id="hero-heading" className="text-display text-balance">
            {t("heroLine1")} {t("heroLine2")}
          </h1>
          <p className="mt-4 max-w-80 text-base leading-snug text-muted-foreground md:max-w-sm md:text-lg md:leading-snug">
            {t("heroBody")}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild size="lg">
              <Link href="/products">{t("heroAction")}</Link>
            </Button>
            <GravitySwitch />
          </div>
          <div className="mt-4 min-h-5 text-sm">{delivery}</div>
        </div>
      </div>
    </section>
  );
}
