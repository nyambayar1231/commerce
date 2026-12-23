# Design directions (M17.1, 2026-12-09)

Three directions were drawn as mockups (home, category navigation, product page; phone width) with
real products, prices and category counts. The mockups are on a private design canvas:
https://claude.ai/artifact/QEV7v8B2Ln4UaS5MZz71iU (only the owner can open it).

**The owner chose A** for now (M17) and wants to move to **C** later, once the catalog has many
products with photos (PLAN M21). B is kept here for reference.

Shared by all three: no delivery day is promised ("маргааш" was dropped; delivery can be the same
day), the delivery fee is still `[ДҮН]`, and the logic (cart, checkout, auth) does not change.

## A · Үнэ тод: price first (chosen, M17)

- **For** a busy buyer who came for a low price. References: Ozon (mn.ozon.com), Flying Tiger, AO.
- **Look:** Onest, white, cool greys, one deep green (#0b6b4f), corners 10–12 px.
- **Home:** full-width search on the first screen, a one-line delivery strip, a compact grid where
  the price is the largest text and every card has its own add-to-cart button.
- **Phones:** a labelled bottom bar (Нүүр, Ангилал, Сагс, Миний).
- **Categories:** a side rail of groups with the subcategories beside it (Ozon, Coupang).
- **Risk:** can read as a discount marketplace. Kept calm by one accent, one grey family and
  photos shot to `photography.md`.

## B · Тухтай гэр: calm home store (reference only)

- **For** someone furnishing a flat who browses by task (cooking, tea, ironing) rather than by
  product type. References: MUJI, IKEA, Nitori.
- **Look:** Golos Text, white, warm greys, sea green (#2f5d62), square corners (4 px), large
  photos, quiet prices. No bottom bar; the menu is in the header.
- **Home:** four large task tiles (picture slots) and an intro line.
- **Categories:** full-screen drill-down with "Бүгдийг үзэх" first (research 2026-11-27).
- **Product page:** large photo, details in accordions (`<details>`).
- **Risk:** only works with good, consistent photos for every product; quiet prices work against
  "cheaper than shoppy.mn".

## C · Тустай зөвлөх: facts first (planned, M21)

- **For** an apartment buyer who checks size, power and capacity before buying. References:
  Coolblue, AO.
- **Look:** Inter, Roboto Condensed for figures, a navy header (#0f1b2d), one orange for actions
  (#c2410c), slate greys (#4f5d73, #f2f4f7), corners 8 px.
- **Product card:** 2–3 key facts as chips under the name, a compare checkbox, price and button.
- **Product page:** "Гол үзүүлэлт" (key specs: e.g. form, battery life, flow rate, warranty),
  "Яагаад энийг?" (one sentence: what it suits, who it is for), "Бусад … харьцуулах" (compare with
  similar products), then delivery and the add-to-cart bar.
- **Categories:** the whole tree on one screen, grouped (the research's desktop pattern, adapted).
- **Needs:**
  - Product specs as data: the API has no product attributes today (no `Attribute` type in
    `apps/api/schema.graphql`). Saleor's product types and attributes are the reference.
  - Specs entered for every product, starting with the best sellers.
  - A one-line reason per product: owner copy.
  - Good photos still matter; the owner's trigger is many products with photos.
- **Risk:** the most data entry of the three; a card without specs looks empty, so a product
  without specs shows no fact row rather than empty chips.
