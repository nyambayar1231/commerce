import type { AddToCartAction } from "@/lib/cart/types";
import type { ProductCardView } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { GRID_COLUMNS_CLASS } from "./grid-columns";
import { PLP_IMAGE_SIZES, ProductCard } from "./product-card";

/** The first row on a wide screen: one of these is the page's largest picture (LCP). */
const EAGER_CARDS = 4;

interface ProductGridProps {
  items: ProductCardView[];
  imageSizes?: string;
  className?: string;
  addAction: AddToCartAction;
}

export function ProductGrid({
  items,
  imageSizes = PLP_IMAGE_SIZES,
  className,
  addAction,
}: ProductGridProps) {
  return (
    <ul data-testid="ProductList" className={cn(GRID_COLUMNS_CLASS, className)}>
      {items.map((product, position) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            priority={position < EAGER_CARDS}
            imageSizes={imageSizes}
            addAction={addAction}
          />
        </li>
      ))}
    </ul>
  );
}
