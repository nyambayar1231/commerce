import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { addToCart } from "@/lib/cart/actions";
import { buildBreadcrumbJsonLd, buildProductJsonLd, serializeJsonLd } from "@/lib/catalog/json-ld";
import { getProduct } from "@/lib/catalog/product";
import { getSimilarProducts } from "@/lib/catalog/similar";
import type { ProductView, VariantView } from "@/lib/catalog/types";
import { getDeliveryPrice } from "@/lib/content/delivery";
import { getShop } from "@/lib/content/shop";
import { getEnv } from "@/lib/env";
import { openGraphFor } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/ui/components/breadcrumbs";
import { AddToCart, type AddToCartState } from "@/ui/components/pdp/add-to-cart";
import { BuyBoxFallback } from "@/ui/components/pdp/buy-box-fallback";
import { PDP_LAYOUT } from "@/ui/components/pdp/gallery-layout";
import {
  getGalleryImages,
  type RawSearchParams,
  resolveSelectedVariant,
  variantParam,
} from "@/ui/components/pdp/gallery-utils";
import { NonMatrixBuyBox } from "@/ui/components/pdp/non-matrix-buy-box";
import { ProductDescription } from "@/ui/components/pdp/product-description";
import { ProductFacts } from "@/ui/components/pdp/product-facts";
import { ProductGallery } from "@/ui/components/pdp/product-gallery";
import { ProductGalleryFallback } from "@/ui/components/pdp/product-gallery-fallback";
import { ProductRouteSkeleton } from "@/ui/components/pdp/product-route-skeleton";
import { BuyBar } from "@/ui/components/pdp/sticky-bar";
import {
  SimilarProducts,
  SimilarProductsSkeleton,
} from "@/ui/sections/similar-products/similar-products";

// The product page (M4.3, ARCHITECTURE §10.4): a synchronous shell with a `ProductDetails`
// island (gallery, name, category, breadcrumbs, description) that holds three nested islands
// reading `searchParams` — the gallery (a selected variant's media first), the price (the
// selected variant's, or the range) and the buy box (the facts box, variants and stock). An
// unknown slug is `notFound()` from the island, a soft 404 (§10.14). No API call at build time
// (§10.7): the loader awaits `connection()`.

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [product, shop] = await Promise.all([getProduct(slug), getShop()]);
  if (product === null) notFound();
  const first = product.images[0];
  return {
    title: product.name,
    description: product.descriptionText === "" ? undefined : product.descriptionText,
    alternates: { canonical: `${getEnv().storefrontUrl}${product.url}` },
    // Open Graph: the first image's 1024 rung (§10.12).
    openGraph: openGraphFor(shop.name, {
      url: `${getEnv().storefrontUrl}${product.url}`,
      ...(first === undefined ? {} : { images: [first.src] }),
    }),
  };
}

export default function ProductPage({ params, searchParams }: PageProps) {
  const t = useTranslations("pdp");
  // `data-hide-bottom-bar` hides the phone tab bar (see nav/bottom-bar.tsx): the buy bar takes its box.
  return (
    <div className={PDP_LAYOUT.main} data-hide-bottom-bar>
      <Suspense fallback={<ProductRouteSkeleton label={t("loading")} />}>
        <ProductDetails params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** The product's identity: the JSON-LD, breadcrumbs, the name, and the three dynamic slots. */
async function ProductDetails({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const [product, tPdp, tBreadcrumbs] = await Promise.all([
    getProduct(slug),
    getTranslations("pdp"),
    getTranslations("breadcrumbs"),
  ]);
  if (product === null) notFound();

  // The default gallery order (no variant): what the fallback shows and the JSON-LD lists.
  const defaultImages = getGalleryImages(product, null);
  const baseUrl = getEnv().storefrontUrl;
  const breadcrumbItems = [
    { name: tBreadcrumbs("home"), href: "/" },
    ...product.breadcrumbs,
    // The current crumb: never a link, but present in the BreadcrumbList with its URL.
    { name: product.name, href: product.url },
  ];
  // The price island's fallback shows what a visitor without `?variant=` sees: the price range.
  const fallbackPrice =
    product.priceRange.max === null
      ? product.priceRange.min
      : tPdp("priceFrom", { price: product.priceRange.min });
  // Direction A: a plain link to the product's category under the name (§2 of the brief).
  const category = product.breadcrumbs.at(-1);
  // "Төстэй бараа": the category crumb's href is `/categories/<slug>`; no category, no row.
  const similarCategorySlug = category?.href.split("/").filter(Boolean).at(-1);

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: the payload is escaped by serializeJsonLd (< > &), so catalog text cannot break out of the script element (ARCHITECTURE §10.13)
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildProductJsonLd(product, baseUrl)) }}
      />
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: same escaping as the Product payload above
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildBreadcrumbJsonLd(breadcrumbItems, baseUrl)),
        }}
      />

      <Breadcrumbs
        items={breadcrumbItems}
        ariaLabel={tBreadcrumbs("ariaLabel")}
        className="mb-6 hidden sm:block"
      />

      <div className={PDP_LAYOUT.grid}>
        <div className={PDP_LAYOUT.galleryColumn}>
          <Suspense
            fallback={
              <ProductGalleryFallback
                image={defaultImages[0] ?? null}
                imageCount={defaultImages.length}
                productName={product.name}
              />
            }
          >
            <VariantGallery product={product} searchParams={searchParams} />
          </Suspense>
        </div>

        <div className={PDP_LAYOUT.infoColumn}>
          <Suspense
            fallback={
              <p className="order-1 text-3xl font-bold tabular-nums text-foreground md:text-5xl">
                {fallbackPrice}
              </p>
            }
          >
            <ProductPrice product={product} searchParams={searchParams} />
          </Suspense>
          <h1 className="order-2 text-balance text-xl font-semibold md:text-3xl">{product.name}</h1>
          {category !== undefined && (
            // A 44 px target (`min-h-11`) that sits as close to the name as plain text (`-my-3`).
            <Link
              href={category.href}
              className="order-3 -my-3 inline-flex min-h-11 items-center self-start text-sm text-muted-foreground underline decoration-2 underline-offset-4 hover:text-foreground"
            >
              {category.name}
            </Link>
          )}
          <Suspense
            fallback={
              <BuyBoxFallback selectVariantLabel={tPdp("selectVariant")} price={fallbackPrice} />
            }
          >
            <BuyBox product={product} searchParams={searchParams} />
          </Suspense>
        </div>

        <ProductDescription
          title={tPdp("description")}
          blocks={product.description}
          className={PDP_LAYOUT.attributesGalleryBlock}
        />
      </div>

      {similarCategorySlug !== undefined && (
        <Suspense fallback={<SimilarProductsSkeleton />}>
          <SimilarProductsIsland
            categorySlug={similarCategorySlug}
            productId={product.id}
            heading={tPdp("similarTitle")}
          />
        </Suspense>
      )}
    </>
  );
}

/** The similar-products island: the category's other products, at most ten, newest first. */
async function SimilarProductsIsland({
  categorySlug,
  productId,
  heading,
}: {
  categorySlug: string;
  productId: string;
  heading: string;
}) {
  const items = await getSimilarProducts(categorySlug, productId);
  return <SimilarProducts heading={heading} items={items} />;
}

/** The gallery island: `?variant=` decides whether the selected variant's media comes first. */
async function VariantGallery({
  product,
  searchParams,
}: {
  product: ProductView;
  searchParams: Promise<RawSearchParams>;
}) {
  const search = await searchParams;
  const selected = resolveSelectedVariant(product, variantParam(search));
  const images = getGalleryImages(product, selected);
  return <ProductGallery images={images} productName={product.name} />;
}

/** The price island: the selected variant's price, or the range; the largest text on the page. */
async function ProductPrice({
  product,
  searchParams,
}: {
  product: ProductView;
  searchParams: Promise<RawSearchParams>;
}) {
  const [search, tPdp] = await Promise.all([searchParams, getTranslations("pdp")]);
  const selected = resolveSelectedVariant(product, variantParam(search));
  const price =
    selected === null
      ? product.priceRange.max === null
        ? product.priceRange.min
        : tPdp("priceFrom", { price: product.priceRange.min })
      : selected.price;

  return (
    <p className="order-1 text-3xl font-bold tabular-nums text-foreground md:text-5xl">{price}</p>
  );
}

/** The buy box island: the facts box, the variant list, the add-to-cart form. */
async function BuyBox({
  product,
  searchParams,
}: {
  product: ProductView;
  searchParams: Promise<RawSearchParams>;
}) {
  const [search, tPdp, delivery] = await Promise.all([
    searchParams,
    getTranslations("pdp"),
    getDeliveryPrice(),
  ]);
  const selected = resolveSelectedVariant(product, variantParam(search));
  const buttonState = addToCartState(selected);
  const price =
    selected === null
      ? product.priceRange.max === null
        ? product.priceRange.min
        : tPdp("priceFrom", { price: product.priceRange.min })
      : selected.price;

  return (
    <form className="order-4 mt-2 flex flex-col gap-6">
      <ProductFacts
        delivery={delivery}
        stock={selected === null ? null : { state: selected.stock, quantity: selected.quantity }}
      />
      <NonMatrixBuyBox
        variants={product.variants}
        selectedVariantId={selected?.id ?? null}
        productSlug={product.slug}
      />
      <AddToCart buttonState={buttonState} variantId={selected?.id ?? null} addAction={addToCart} />
      <BuyBar
        price={price}
        buttonState={buttonState}
        variantId={selected?.id ?? null}
        addAction={addToCart}
      />
    </form>
  );
}

/** The add-to-cart button's state: nothing chosen, the chosen variant sold out, or ready. */
function addToCartState(selected: VariantView | null): AddToCartState {
  if (selected === null) return "chooseVariant";
  return selected.stock === "outOfStock" ? "outOfStock" : "ready";
}
