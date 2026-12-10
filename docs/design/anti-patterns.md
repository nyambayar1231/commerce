# Anti-patterns: what Homely never does

Written 2026-12-09 (PLAN M17.2d). Each entry: what it looks like, why it's wrong for direction A
("price first", [brand.md](brand.md)), what to do instead ([system.md](system.md)), and where it
still is. Screenshots are of our own storefront on the `redesign` branch at 390 px (phone),
2026-12-09, unless marked "before". When a step removes an example, keep the entry and its picture
so nobody brings it back.

## With screenshots

### 1 A welcome headline instead of the shop

![Home hero: "Hantesi-Mongolia-д тавтай морил" and a generic sentence](anti-patterns/welcome-hero.jpg)

- **Wrong:** "…-д тавтай морил" and a sentence that could be on any shop take the best space on the
  first screen and say nothing about what we sell or why it's cheaper. brand.md (Voice) rules out
  "Тавтай морил" headlines.
- **Instead:** the first phone screen shows search, then categories or products with prices. If
  the home page has a headline, it states the offer in plain words.
- **Fixed in:** M17.4 (the hero and its messages are gone; the home opens with the delivery strip,
  category chips and products, and the shop's name is a visually hidden `h1`).

### 2 A decorative band before the products

![Product list: a 340 px grey band with wavy lines above the filter row; no product names or prices on the first screen](anti-patterns/products-first-screen.jpg)

- **Wrong:** the page title sits in a 340 px grey band with decorative lines and a sentence that
  repeats the title. On a phone the first screen ends before any product name or price.
- **Instead:** a one-line title, the filter and sort row, and the first row of products, with
  prices, on the first phone screen (system.md §3: no decorative band taller than about 120 px).
- **Fixed in:** M17.3 on category pages and M17.5 on `/products` and `/collections/[slug]`
  (`src/ui/components/plp/category-page-header.tsx`: a back link or breadcrumbs, the title and
  any subcategory tiles, then the filter row; `category-hero.tsx` and `wave-pattern.tsx` are
  deleted).

### 3 A product card where the price isn't the point

![Product card: an empty grey well, "БЭЛЭГ ДУРСГАЛ" in spaced capitals, the name, "Эхлэх үнэ: ₮ 30,000" in grey, "Дууссан" in small grey text, no button](anti-patterns/product-card.jpg)

- **Wrong**, five times over:
  - The category is in spaced capitals ("БЭЛЭГ ДУРСГАЛ"): long and hard to read in Cyrillic.
  - The price is grey and no larger than the name, behind the prefix "Эхлэх үнэ:".
  - There's no add-to-cart button on the card.
  - The empty well doesn't say there's no photo.
  - "Дууссан" (sold out) is small grey text that's easy to miss.
- **Instead:** the price is the largest text, in `foreground`, bold. The card has its own
  "Сагсанд хийх" button (`sm`), or a disabled "Дууссан". The category label, if kept, is in
  sentence case. "Эхлэх үнэ" appears only when variants really differ in price. The no-photo well
  follows system.md §6.
- **Fixed in:** M17.5 (`src/ui/components/plp/product-card.tsx`: a square well with "Зураг
  байхгүй" when there is no photo, the price first in bold, a two-line name, and one full-width
  button per card: "Сагсанд хийх", "Хувилбар сонгох" or a disabled "Дууссан"; prices "5,000₮",
  starting prices "30,000₮-өөс").

### 4 A gradient standing in for a photo

![Home category tiles: grey-to-dark gradients with white category names on them](anti-patterns/gradient-tiles.jpg)

- **Wrong:** with no category photo, the tile paints a grey gradient and puts white text on it. It
  looks like a broken image and fakes depth the shop doesn't have.
- **Instead:** a real photo shot to [photography.md](photography.md), or a plain text tile on
  `secondary` with the name in `foreground` (system.md §6).
- **Fixed in:** M17.3 (`src/ui/sections/category-tile-grid/`: text tiles on `secondary` with the
  name and product count; the API has no category photos yet). The home layout around it is M17.4.

### 5 An empty image well that fills the screen

![Product page with no photo: a 450 px grey panel saying "Зураг байхгүй" above the name, price and button](anti-patterns/no-photo-product-page.jpg)

- **Wrong:** without a photo, more than half of the first screen is an empty grey panel. The name,
  price and button only just fit above the bottom bar, and on a shorter phone they don't.
- **Instead:** cap the empty well (system.md §6) so the name, price, stock and "Сагсанд хийх" sit
  comfortably on the first phone screen; use the space for facts once products have them (M21).
- **Fixed in:** M17.6a (`src/ui/components/pdp/gallery-image-frame.tsx`: a 160 px band, 256 px
  from `md`; the price, name, delivery, stock and button now fit on the first 390 px screen).

### 6 Heavy dark bands (before)

![Before M17.2c3: a near-black footer band under a light page](anti-patterns/dark-footer.jpg)

- **Wrong:** a near-black band is the heaviest thing on the page and carries the least (a shop
  name and a copyright line). It also needed its own "inverse" grey scale.
- **Instead:** the light grey footer (`secondary`). Dark bands stay out; the unused `inverse`
  tokens were deleted in M17.8b.
- **Fixed in:** M17.2c3 (`src/ui/components/footer.tsx`).

## Rules without pictures

Each of these is a default ban. An exception needs the owner and a reason that fits this shop.

7. **A second accent or a warm grey.** One green and one cool grey family (system.md §1). No blue
   link here and teal button there, no beige panel.
8. **AI-default styling.** Purple or indigo gradients, glowing buttons, glass cards, mesh-gradient
   heroes, sparkles in headings, confetti for small events.
9. **More than one green button in a view.** Only the main action is `default`; everything else is
   `outline`, `secondary`, `ghost` or `link`.
10. **Emoji as icons.** Icons are lucide outline icons at 20 or 24 px; no emoji in the interface.
11. **Spaced capitals in Cyrillic** (`uppercase tracking-wide`) for labels, buttons or headings.
12. **The placeholder as the label**, fields under 44 px, or text under 16 px in a field (iOS
    Safari zooms into it and the page jumps).
13. **Promises the shop can't keep:** a delivery day ("маргааш хүргэнэ"), "only 2 left",
    countdowns or "hot" badges without real data and a rule behind them.
14. **Actions that appear only on hover.** Phones have no hover; the card's quick-add button is
    always visible.
15. **Text on photos** (except an image's own caption bar), and auto-rotating banners for the main
    message.
16. **Pop-ups on arrival:** newsletter, app download or discount modals. The cookie notice, if
    one is ever needed, is a bar, not a modal.
17. **Raw colours and one-off sizes:** hex values, `bg-white`, `text-black`, `py-[37px]`, a
    radius outside the corner lock (system.md §1, §3, §4).
18. **The happy path only:** a component without its loading, empty, error, sold-out and no-photo
    states (system.md §8).
