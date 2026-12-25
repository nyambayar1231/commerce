import type { ProductViewImage } from "@/lib/catalog/types";
import { ProductImage } from "@/ui/atoms/product-image";
import { EmptyStage } from "./empty-stage";
import { GalleryImageFrame } from "./gallery-image-frame";
import {
  PDP_MAIN_IMAGE_HEIGHT,
  PDP_MAIN_IMAGE_SIZES,
  PDP_MAIN_IMAGE_WIDTH,
} from "./gallery-layout";
import { ProductGalleryShell } from "./product-gallery-shell";

interface ProductGalleryFallbackProps {
  image: ProductViewImage | null;
  imageCount: number;
  productName: string;
}

export function ProductGalleryFallback({
  image,
  imageCount,
  productName,
}: ProductGalleryFallbackProps) {
  return (
    <ProductGalleryShell imageCount={imageCount}>
      {image === null ? (
        <EmptyStage productName={productName} />
      ) : (
        <GalleryImageFrame className="aspect-square w-full">
          <ProductImage
            image={{ src: image.src, srcSet: image.srcSet, alt: image.alt }}
            sizes={PDP_MAIN_IMAGE_SIZES}
            width={PDP_MAIN_IMAGE_WIDTH}
            height={PDP_MAIN_IMAGE_HEIGHT}
            priority
            className="object-contain"
          />
        </GalleryImageFrame>
      )}
    </ProductGalleryShell>
  );
}
