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

/** The widths of the grid's columns (`grid-columns.ts`): four, three, then two. */
export const PLP_IMAGE_SIZES = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw";

const PHOTO_SIZE = 256;

/** Without its button (`showAction={false}`) a card has nothing to add to the cart with. */
export type ProductCardProps = {
  product: ProductCardView;
  priority?: boolean;
  imageSizes?: string;
} & ({ showAction?: true; addAction: AddToCartAction } | { showAction: false; addAction?: never });

/** One product in a grid: its picture, the price first, the name, and one way to buy it. */
export function ProductCard({
  product,
  priority = false,
  imageSizes = PLP_IMAGE_SIZES,
  addAction,
}: ProductCardProps) {
  const t = useTranslations("plp");
  return (
    <article className="group flex h-full flex-col">
      <CardPicture product={product} priority={priority} sizes={imageSizes} />
      {/* One link for both, so it is read as "price, name". */}
      <ProductCardLink href={product.href} className="group/name mt-3 mb-auto text-foreground">
        {product.price !== null && (
          <span className="block text-lg font-bold tabular-nums md:text-xl">
            {product.priceFrom ? t("priceFrom", { price: product.price }) : product.price}
          </span>
        )}{" "}
        <h3 className="mt-0.5 line-clamp-2 min-h-10 text-sm leading-5 break-words underline-offset-3 group-hover/name:underline">
          {product.name}
        </h3>
      </ProductCardLink>
      {addAction ? (
        <CardAction product={product} addAction={addAction} />
      ) : (
        product.soldOut && <p className="mt-1 text-sm text-muted-foreground">{t("soldOut")}</p>
      )}
    </article>
  );
}

/** The square: the photo on white, or a drawing on lilac that says there is no photo. */
function CardPicture({
  product,
  priority,
  sizes,
}: {
  product: ProductCardView;
  priority: boolean;
  sizes: string;
}) {
  const t = useTranslations("pdp");
  return (
    <div
      className={cn(
        "relative aspect-square overflow-hidden rounded-card",
        product.image ? "bg-card" : "bg-lilac",
      )}
    >
      <ProductCardLink
        href={product.href}
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0"
      >
        {product.image ? (
          <ProductImage
            image={product.image}
            sizes={sizes}
            width={PHOTO_SIZE}
            height={PHOTO_SIZE}
            priority={priority}
            className="absolute inset-0 object-contain"
          />
        ) : (
          <>
            <FloorShadow className="absolute inset-x-[30%] bottom-[8%] ease-emphasized motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-x-80" />
            <ObjectSprite
              kind={objectKind(product.name)}
              eager={priority}
              className="absolute top-[11%] left-[14%] size-[72%] ease-emphasized motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1.5"
            />
          </>
        )}
      </ProductCardLink>
      {!product.image && (
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-foreground">
          {t("noImage")}
        </span>
      )}
    </div>
  );
}

function CardAction({
  product,
  addAction,
}: {
  product: ProductCardView;
  addAction: AddToCartAction;
}) {
  const t = useTranslations("plp");
  if (product.soldOut) {
    // Full strength, not faded: "sold out" has to be easy to read.
    return (
      <Button
        type="button"
        variant="secondary"
        disabled
        className="mt-3 w-full text-muted-foreground disabled:opacity-100"
      >
        {t("soldOut")}
      </Button>
    );
  }
  if (product.quickAddVariantId !== null) {
    return (
      <QuickAddButton
        variantId={product.quickAddVariantId}
        productName={product.name}
        addAction={addAction}
      />
    );
  }
  return (
    <Button asChild variant="outline" className="mt-3 w-full">
      <ProductCardLink href={product.href}>
        <span className="sr-only">{product.name}:</span> {t("chooseVariant")}
      </ProductCardLink>
    </Button>
  );
}
