import type { ProductCardImage } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/ui/atoms/product-image";
import { objectKind } from "@/ui/weightless/kinds";
import { ObjectSprite } from "@/ui/weightless/object-sprite";

/**
 * A cart or order line's picture; the caller's `className` sets its size. White behind a photo and
 * lilac behind a drawing, so a drawing never passes for the product's own photo.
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
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-xl",
        image ? "bg-card" : "bg-lilac",
        className,
      )}
    >
      {image ? (
        <ProductImage
          image={image}
          sizes="128px"
          width={128}
          height={128}
          className="object-contain"
        />
      ) : (
        <ObjectSprite kind={objectKind(productName)} className="size-[80%]" />
      )}
    </div>
  );
}
