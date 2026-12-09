import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { addToCart } from "@/lib/cart/actions";
import { getCategoryTree } from "@/lib/catalog/categories";
import { popularCategories } from "@/lib/catalog/category-nav";
import { serializeJsonLd } from "@/lib/catalog/json-ld";
import { getDeliveryPrice } from "@/lib/content/delivery";
import {
  FEATURED_COLLECTION_SLUG,
  getFeaturedCollection,
  getHomeCategories,
  getNewestProducts,
} from "@/lib/content/home";
import { getShop } from "@/lib/content/shop";
import { getEnv } from "@/lib/env";
import { buildOrganizationJsonLd } from "@/lib/seo/organization";
import { CategoryChips, CategoryChipsSkeleton } from "@/ui/components/nav/category-chips";
import {
  CategoryTileGrid,
  CategoryTileGridSkeleton,
} from "@/ui/sections/category-tile-grid/category-tile-grid";
import { DeliveryStrip, DeliveryStripSkeleton } from "@/ui/sections/delivery-strip/delivery-strip";
import {
  ProductSection,
  ProductSectionSkeleton,
} from "@/ui/sections/product-section/product-section";

// The home page (ARCHITECTURE §10.4, M17.4): a synchronous shell, each island in `<Suspense>` with
// a sized skeleton. There is no hero (M17.4b): the shop's name is the page's only `h1`, visually
// hidden. Then come the delivery strip, the category chips, the product sections and the category
// tiles (mockup A).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("home");
  return {
    description: t("description"),
    alternates: { canonical: `${getEnv().storefrontUrl}/` },
  };
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <OrganizationJsonLd />
      </Suspense>
      <Suspense fallback={null}>
        <HomeHeading />
      </Suspense>
      <Suspense fallback={<DeliveryStripSkeleton />}>
        <HomeDelivery />
      </Suspense>
      <Suspense fallback={<CategoryChipsSkeleton />}>
        <HomeCategoryChips />
      </Suspense>
      <Suspense fallback={<ProductSectionSkeleton />}>
        <HomeProducts />
      </Suspense>
      <Suspense fallback={<CategoryTileGridSkeleton />}>
        <HomeCategories />
      </Suspense>
    </>
  );
}

/** `Organization` structured data (§10.14): the shop's name and the storefront origin. */
async function OrganizationJsonLd() {
  const shop = await getShop();
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: escaped by serializeJsonLd (< > &), so the shop name cannot break out of the script element (ARCHITECTURE §10.13)
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(buildOrganizationJsonLd(shop.name, getEnv().storefrontUrl)),
      }}
    />
  );
}

/** The page's only `h1`, visually hidden: the shop's name. */
async function HomeHeading() {
  const shop = await getShop();
  return <h1 className="sr-only">{shop.name}</h1>;
}

/** The delivery strip; nothing while the shop has no active shipping method. */
async function HomeDelivery() {
  const delivery = await getDeliveryPrice();
  return delivery === null ? null : <DeliveryStrip delivery={delivery} />;
}

/** The popular leaf categories as chips; the component renders nothing for an empty shop. */
async function HomeCategoryChips() {
  const tree = await getCategoryTree();
  return <CategoryChips categories={popularCategories(tree)} />;
}

/**
 * The product sections, one island with one skeleton: the featured collection (hidden while it is
 * missing or empty, as on production today, so it never flashes a placeholder that then
 * vanishes), then the newest products (hidden when the shop has none).
 */
async function HomeProducts() {
  const [t, featured, newest] = await Promise.all([
    getTranslations("home"),
    getFeaturedCollection(),
    getNewestProducts(),
  ]);
  return (
    <>
      {featured !== null ? (
        <ProductSection
          headingId="home-featured-heading"
          heading={featured.name}
          items={featured.items}
          viewAllHref={`/collections/${FEATURED_COLLECTION_SLUG}`}
          addAction={addToCart}
        />
      ) : null}
      {newest.length > 0 ? (
        <ProductSection
          headingId="home-newest-heading"
          heading={t("newestTitle")}
          items={newest}
          viewAllHref="/products"
          addAction={addToCart}
        />
      ) : null}
    </>
  );
}

/** The top-level categories as tiles; hidden while the shop has none. */
async function HomeCategories() {
  const [t, categories] = await Promise.all([getTranslations("home"), getHomeCategories()]);
  if (categories.length === 0) return null;
  return <CategoryTileGrid heading={t("categoriesTitle")} tiles={categories} />;
}
