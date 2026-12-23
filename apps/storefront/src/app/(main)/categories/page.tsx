import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { getCategoryTree } from "@/lib/catalog/categories";
import { categoryRailGroups } from "@/lib/catalog/category-nav";
import { getEnv } from "@/lib/env";
import { CategoryBrowser, CategoryBrowserSkeleton } from "@/ui/components/nav/category-browser";

// The category screen (ARCHITECTURE §10.4): a synchronous shell (so it prerenders) with the page
// title, then one island that reads the cached category tree and hands the rail's groups to the
// browser. The title is a message, so its own small island awaits `getTranslations`.

const BASE_PATH = "/categories";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("categories");
  return {
    title: t("title"),
    alternates: { canonical: `${getEnv().storefrontUrl}${BASE_PATH}` },
  };
}

export default function CategoriesPage() {
  return (
    <>
      <div className="container-content pt-4 pb-3 md:pt-6 md:pb-4">
        <h1 className="text-h1">
          <Suspense
            fallback={
              <span
                aria-hidden="true"
                className="inline-block h-[1em] w-24 animate-pulse rounded bg-muted align-middle"
              />
            }
          >
            <CategoriesTitle />
          </Suspense>
        </h1>
      </div>
      <Suspense fallback={<CategoryBrowserSkeleton />}>
        <CategoriesBrowser />
      </Suspense>
    </>
  );
}

/** The page's name from `messages`; the fallback above keeps the line's height. */
async function CategoriesTitle() {
  const t = await getTranslations("categories");
  return t("title");
}

/** The rail's groups and their panels, from the published category tree (cached). */
async function CategoriesBrowser() {
  const tree = await getCategoryTree();
  return <CategoryBrowser groups={categoryRailGroups(tree)} />;
}
