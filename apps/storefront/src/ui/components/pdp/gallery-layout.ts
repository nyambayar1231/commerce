/**
 * The single PDP layout: shell, islands, fallbacks and skeleton all take their classes from
 * here, so they can never disagree.
 */
export const PDP_LAYOUT = {
  main: "container-super-wide flex-1 py-4 sm:py-6",
  grid: "flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,55%)_minmax(20rem,32rem)] lg:items-start lg:justify-between lg:gap-12",
  galleryColumn: "order-1 min-w-0 lg:col-start-1 lg:row-start-1",
  infoColumn:
    "order-2 flex flex-col gap-2 lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start",
  attributesGalleryBlock: "order-3 mt-10 min-w-0 lg:col-start-1 lg:row-start-2 lg:mt-12",
} as const;

export const PDP_MAIN_IMAGE_SIZES = "(max-width: 1024px) 100vw, 50vw";
export const PDP_MAIN_IMAGE_WIDTH = 1024;
export const PDP_MAIN_IMAGE_HEIGHT = 1024;
export const PDP_THUMB_IMAGE_SIZE = 80;
