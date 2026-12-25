import type { ProductCardImage } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  image: ProductCardImage | null;
  sizes: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
}

/**
 * A stored product image in its explicit box. The API already writes each WebP size, so the
 * browser gets the file directly rather than a second optimizer pass; width and height keep
 * layout stable.
 */
export function ProductImage({
  image,
  sizes,
  width,
  height,
  priority = false,
  className,
}: ProductImageProps) {
  if (image === null) {
    return <div aria-hidden="true" className={cn("h-full w-full bg-secondary", className)} />;
  }
  return (
    // biome-ignore lint/performance/noImgElement: the API stores each WebP rung already.
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      alt={image.alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      draggable={false}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
