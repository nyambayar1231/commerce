import type { Metadata } from "next";

// Shared metadata pieces (ARCHITECTURE §10.14). Next replaces `openGraph` as a whole when a route
// sets it, so every route that sets one spreads `openGraphFor` to keep the shop-wide defaults.

export const OG_LOCALE = "mn_MN";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/** The brand's share picture, `src/app/opengraph-image.png`: 1200 × 630. */
const SHARE_PICTURE = "/opengraph-image.png";

/** The default Open Graph block of the root layout. */
export function defaultOpenGraph(siteName: string): OpenGraph {
  return { type: "website", locale: OG_LOCALE, siteName };
}

/** The defaults plus a route's own fields; without an image of its own it shares the brand's. */
export function openGraphFor(siteName: string, extra: Partial<OpenGraph> = {}): OpenGraph {
  return { ...defaultOpenGraph(siteName), images: [SHARE_PICTURE], ...extra } as OpenGraph;
}
