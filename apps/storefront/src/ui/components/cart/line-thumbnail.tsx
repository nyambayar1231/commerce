// Adapted from saleor-storefront: src/ui/components/cart/cart-drawer.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { Image } from "lucide-react";
import type { ProductCardImage } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/ui/atoms/product-image";

/**
 * A cart line's thumbnail well (system.md §6, §8): the photo in the grey well (`object-contain`),
 * or a centred `Image` icon when there is no photo — never a blank box, no text. Free of cart
 * logic so the checkout summary can reuse it (M17.7b); the caller sets the size through
 * `className`.
 */
export function LineThumbnail({
  image,
  className,
}: {
  image: ProductCardImage | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-card bg-secondary",
        className,
      )}
    >
      {image === null ? (
        <Image className="size-6 text-muted-foreground" aria-hidden="true" />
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
