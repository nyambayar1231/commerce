// Public surface of the `catalog` module (ARCHITECTURE.md §2).

export type {
  CategoryCreateInput,
  CategoryError,
  CategoryResult,
  CategoryRow,
  CategoryUpdateInput,
} from "./categories.ts";
export {
  createCategory,
  deleteCategories,
  deleteCategory,
  getCategory,
  getCategoryAncestors,
  getCategoryLevel,
  NotFoundError,
  updateCategory,
} from "./categories.ts";
export type {
  CategoryListArgs,
  CategoryListRow,
  CategoryPage,
  CategorySortField,
  OrderDirection,
} from "./categoryList.ts";
export { InvalidCursorError, listCategories } from "./categoryList.ts";
export type {
  CollectionCreateInput,
  CollectionError,
  CollectionErrorCode,
  CollectionListArgs,
  CollectionListRow,
  CollectionPage,
  CollectionProductsResult,
  CollectionPublished,
  CollectionResult,
  CollectionRow,
  CollectionSortField,
  CollectionUpdateInput,
} from "./collections.ts";
export {
  addCollectionProducts,
  CollectionNotFoundError,
  createCollection,
  deleteCollection,
  deleteCollections,
  getCollection,
  isCollectionPublished,
  listCollections,
  removeCollectionProducts,
  updateCollection,
} from "./collections.ts";
export { DEMO_CATEGORIES, seedDemoCatalog } from "./demoCatalog.ts";
export { parseDescription } from "./description.ts";
export type { CatalogLoaders, ThumbnailLoaderKey } from "./loaders.ts";
export { createCatalogLoaders } from "./loaders.ts";
export type {
  ProductMediaCreateInput,
  ProductMediaError,
  ProductMediaErrorCode,
  ProductMediaReorderResult,
  ProductMediaResult,
  ProductMediaRow,
  ProductMediaThumbnailRow,
  ProductMediaUpdateInput,
} from "./media.ts";
export {
  createProductMedia,
  deleteProductMedia,
  getProductMedia,
  ProductMediaNotFoundError,
  reorderProductMedia,
  updateProductMedia,
} from "./media.ts";
export type { ImageFile, ImageFormat, UploadedFile } from "./mediaFile.ts";
export { detectImageFormat, MAX_IMAGE_BYTES, validateImageFile } from "./mediaFile.ts";
export type {
  ProductListArgs,
  ProductListRow,
  ProductPage,
  ProductSortField,
} from "./productList.ts";
export { listProducts } from "./productList.ts";
export type {
  ProductCreateInput,
  ProductError,
  ProductErrorCode,
  ProductResult,
  ProductRow,
  ProductUpdateInput,
  ProductVariantCreateInput,
  ProductVariantResult,
  ProductVariantRow,
  ProductVariantUpdateInput,
} from "./products.ts";
export {
  createProduct,
  createProductVariant,
  deleteProduct,
  deleteProducts,
  deleteProductVariant,
  getMinimalVariantPrice,
  getProduct,
  getProductVariant,
  getProductVariants,
  getProductVariantsByIds,
  isProductPublished,
  isProductSellable,
  lockProductVariant,
  lockVariantsForKeyShare,
  ProductNotFoundError,
  toMoney,
  updateProduct,
  updateProductVariant,
} from "./products.ts";
export { slugify } from "./slug.ts";
export type { ThumbnailSizeRounding } from "./thumbnails.ts";
export {
  DEFAULT_THUMBNAIL_SIZE,
  getOrCreateThumbnail,
  getThumbnailSize,
  ImageTooLargeError,
  InvalidImageError,
  parseThumbnailUrlFormat,
  THUMBNAIL_SIZES,
  thumbnailUrlFormat,
} from "./thumbnails.ts";
export type {
  VariantMediaError,
  VariantMediaErrorCode,
  VariantMediaResult,
} from "./variantMedia.ts";
export { assignVariantMedia, unassignVariantMedia } from "./variantMedia.ts";
