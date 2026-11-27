# Photography: image spec

The rules every product and category photo follows (PLAN M17.0–M17.1). The owner's how-to guide is
the private page https://claude.ai/artifact/7pW7kvgE5S2GfjagUqHMk6. The research behind both is in
[research/2026-11-27-product-photos.md](research/2026-11-27-product-photos.md).

## Files

| What | Rule |
|---|---|
| Master | Square, 2048 × 2048 px |
| Background | Pure white, RGB 255, 255, 255; a transparent PNG cut-out is kept as well |
| Product | Centred, about 85% of the frame, whole, one unit; no props, packaging or text on the hero |
| Format | JPEG (the API accepts JPEG, PNG, GIF, WebP up to 10 MB: `MAX_IMAGE_BYTES`); never HEIC |
| Names | `<SKU>_<n>-<shot>.jpg`, n = gallery position |
| Colour | Corrected for truth only: white balance, exposure, straightening; no filters |

## Gallery order

1. Hero (front, white) · 2. In scale (hand or counter) · 3. Controls · 4. Capacity and material ·
5. Plug and label (appliances) · 6. In the box · then In use for the pricier products.
5–6 photos per product.

## How the storefront uses them (design decision for M17.2, M17.5, M17.6)

- Every product photo sits in the **same square frame** in cards, the gallery and the cart. Today
  the frames differ (card 3:4, product page 4:5, category tile 4:3, all `object-cover`) and crop
  the same photo three ways.
- The hero is the product card image and the first gallery image. A category tile uses the hero
  cut-out of a representative product: a "visual label", as Baymard recommends for category pages.
- Products without a photo get a designed empty state, never a grey box with "Зураг байхгүй".
- No AI-generated product images, and supplier photos only with the supplier's written permission.
