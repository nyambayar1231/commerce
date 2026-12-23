// Adapted from saleor-storefront: src/ui/components/plp/{product-card,product-card-base}.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AddToCartAction } from "@/lib/cart/types";
import type { ProductCardView } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/ui/atoms/product-image";
import { FloorShadow } from "@/ui/weightless/floor-shadow";
import { objectKind } from "@/ui/weightless/kinds";
import { ObjectSprite } from "@/ui/weightless/object-sprite";
import { ProductCardLink } from "./product-card-link";
import { QuickAddButton } from "./quick-add-button";

/** The card grid's `sizes`: 4 columns ≥1024px, 3 ≥640px, 2 below. */
export const PLP_IMAGE_SIZES = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw";

/** The square image well's declared intrinsic size (system.md §6: every product framed the same). */
const CARD_IMAGE_WIDTH = 256;
const CARD_IMAGE_HEIGHT = 256;

interface ProductCardBaseProps {
  product: ProductCardView;
  /** Eager, high-priority image: the first four cards of a page (the LCP rung). */
  priority?: boolean;
  imageSizes?: string;
}

/**
 * The card's one action. Most grids have it — a quick-add button or a "choose a variant" link and
 * therefore an `addToCart` action; the similar-products row has none (the page keeps one green
 * button), and then the action prop is not accepted at all.
 */
export type ProductCardProps = ProductCardBaseProps &
  (
    | {
        showAction?: true;
        /** The `addToCart` Server Action: the card's one button (quick add or variant choice). */
        addAction: AddToCartAction;
      }
    | { showAction: false; addAction?: never }
  );

/**
 * One grid cell, price first: a square well holding the image link (hidden from assistive tech and
 * the tab order), then one link whose accessible name is "price, name", then one full-width button — quick add, "choose a variant", or a disabled "sold
 * out". With no photo (the normal case on production) a drawn object of the same kind stands in a
 * lilac well, and the well still says "Зураг байхгүй": a drawing is never passed off as a photo.
 * `showAction={false}` drops the button entirely and says "Дууссан" as text under the name.
 */
export function ProductCard(props: ProductCardProps) {
  const { product, priority = false, imageSizes = PLP_IMAGE_SIZES } = props;
  const t = useTranslations("plp");
  const tPdp = useTranslations("pdp");
  const kind = objectKind(product.name);

  return (
    <article className="group/card flex h-full flex-col">
      <div
        className={cn(
          "relative aspect-square overflow-hidden rounded-card",
          product.image === null ? "bg-lilac" : "bg-card",
        )}
      >
        <ProductCardLink
          href={product.href}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 z-0 block"
        >
          {product.image === null ? (
            // `absolute inset-0`: the link wraps its children in a span with no height (its
            // pending state), so `h-full` would have nothing to fill and the text sits at the top.
            <div className="absolute inset-0">
              <FloorShadow className="absolute inset-x-[30%] bottom-[8%] transition-transform duration-300 ease-emphasized motion-safe:group-hover/card:scale-x-80" />
              <ObjectSprite
                kind={kind}
                eager={priority}
                className="absolute inset-x-[14%] top-[11%] size-[72%] transition-transform duration-300 ease-emphasized motion-safe:group-hover/card:-translate-y-1.5"
              />
              <span className="absolute top-3 left-3 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-foreground">
                {tPdp("noImage")}
              </span>
            </div>
          ) : (
            <ProductImage
              image={product.image}
              sizes={imageSizes}
              width={CARD_IMAGE_WIDTH}
              height={CARD_IMAGE_HEIGHT}
              priority={priority}
              className="object-contain"
            />
          )}
        </ProductCardLink>
      </div>

      <ProductCardLink
        href={product.href}
        className="group mt-3 mb-auto block no-underline hover:no-underline"
      >
        {product.price !== null && (
          <p className="text-lg font-bold tabular-nums text-foreground md:text-xl">
            {product.priceFrom ? t("priceFrom", { price: product.price }) : product.price}
          </p>
        )}
        <h3 className="mt-0.5 line-clamp-2 min-h-10 text-sm leading-5 text-foreground break-words underline-offset-3 group-hover:underline">
          {product.name}
        </h3>
      </ProductCardLink>

      {props.showAction !== false ? (
        product.soldOut ? (
          // Full-strength grey text, not the disabled 50 % fade: sold out must be easy to read
          // (anti-patterns.md #3), and the grey button without green still says it can't be used.
          <Button
            variant="secondary"
            disabled
            className="mt-3 w-full text-muted-foreground disabled:opacity-100"
          >
            {t("soldOut")}
          </Button>
        ) : product.quickAddVariantId !== null ? (
          <QuickAddButton
            variantId={product.quickAddVariantId}
            productName={product.name}
            addAction={props.addAction}
          />
        ) : (
          <Button asChild variant="outline" className="mt-3 w-full">
            <ProductCardLink href={product.href}>
              <span className="sr-only">{product.name}:</span> {t("chooseVariant")}
            </ProductCardLink>
          </Button>
        )
      ) : product.soldOut ? (
        // No button here (the page keeps one green button, anti-patterns.md #9), but the sold-out
        // state must still be said (anti-patterns.md #18).
        <p className="mt-1 text-sm text-muted-foreground">{t("soldOut")}</p>
      ) : null}
    </article>
  );
}
