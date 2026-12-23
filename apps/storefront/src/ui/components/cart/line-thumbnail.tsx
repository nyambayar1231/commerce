// Adapted from saleor-storefront: src/ui/components/cart/cart-drawer.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import type { ProductCardImage } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/ui/atoms/product-image";
import { objectKind } from "@/ui/weightless/kinds";
import { ObjectSprite } from "@/ui/weightless/object-sprite";

/**
 * A cart line's thumbnail well (system.md §6, §8): the photo in a white well (`object-contain`),
 * or a drawn object of the same kind when there is no photo. Free of cart
 * logic so the checkout summary can reuse it (M17.7b); the caller sets the size through
 * `className`.
 */
export function LineThumbnail({
  image,
  productName,
  className,
}: {
  image: ProductCardImage | null;
  productName: string;
  className?: string;
}) {
  const kind = objectKind(productName);
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-xl",
        image === null ? "bg-lilac" : "bg-card",
        className,
      )}
    >
      {image === null ? (
        <ObjectSprite kind={kind} className="size-[80%]" />
      ) : (
        <ProductImage
          image={image}
          sizes="128px"
          width={128}
          height={128}
          className="object-contain"
        />
      )}
    </div>
  );
}
