import type { ProductView, ProductViewImage, VariantView } from "@/lib/catalog/types";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function variantParam(searchParams: RawSearchParams): string | undefined {
  const value = searchParams.variant;
  const single = Array.isArray(value) ? value[0] : value;
  return single === undefined || single === "" ? undefined : single;
}

export function resolveSelectedVariant(
  product: ProductView,
  param: string | undefined,
): VariantView | null {
  if (product.variants.length === 1) return product.variants[0] ?? null;
  if (param === undefined) return null;
  return product.variants.find((variant) => variant.id === param) ?? null;
}

export function getGalleryImages(
  product: ProductView,
  selected: VariantView | null,
): ProductViewImage[] {
  if (selected === null || selected.mediaIds.length === 0) return product.images;
  const media = new Set(selected.mediaIds);
  const own = product.images.filter((image) => media.has(image.id));
  if (own.length === 0) return product.images;
  const rest = product.images.filter((image) => !media.has(image.id));
  return [...own, ...rest];
}
