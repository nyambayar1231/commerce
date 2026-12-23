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
import { CategoryList, CategoryListSkeleton } from "@/ui/sections/category-list/category-list";
import { DeliveryLine } from "@/ui/sections/hero/delivery-line";
import { Hero } from "@/ui/sections/hero/hero";
import {
  ProductSection,
  ProductSectionSkeleton,
} from "@/ui/sections/product-section/product-section";

// The home page (ARCHITECTURE §10.4): a synchronous shell, so the hero is in the first bytes, and
// each part that reads data is an island in `<Suspense>`. Hero, category chips, product sections,
// then the categories as large links.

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
      <Hero
        delivery={
          <Suspense fallback={null}>
            <HomeDelivery />
          </Suspense>
        }
      />
      <Suspense fallback={<CategoryChipsSkeleton />}>
        <HomeCategoryChips />
      </Suspense>
      <Suspense fallback={<ProductSectionSkeleton itemCount={8} />}>
        <HomeProducts />
      </Suspense>
      <Suspense fallback={<CategoryListSkeleton />}>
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

/** The delivery line; nothing while the shop has no active shipping method. */
async function HomeDelivery() {
  const delivery = await getDeliveryPrice();
  return delivery === null ? null : <DeliveryLine delivery={delivery} />;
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

/** The top-level categories as large links; hidden while the shop has none. */
async function HomeCategories() {
  const [t, categories] = await Promise.all([getTranslations("home"), getHomeCategories()]);
  if (categories.length === 0) return null;
  return <CategoryList heading={t("categoriesTitle")} items={categories} />;
}
