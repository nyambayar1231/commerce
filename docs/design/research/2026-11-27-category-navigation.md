# Category navigation: research

2026-11-27 · researcher · brief `.ai/briefs/r-categories.md`

## Research findings

1. **Mega menus are the right tool for a deep tree, and they may show more than one level.**
   Mega menus are "big, two-dimensional panels divided into groups of navigation options", "everything
   visible at once — no scrolling", and they "allow designers to show multiple levels of the site's
   information architecture" — in 3 of NN/g's 5 examples the menu held first- *and* second-level
   categories. Warnings: group into "related sets", keep a "medium level of granularity", concise
   front-loaded labels, no made-up terms, "show each choice only once", and avoid GUI widgets and a
   search box inside the menu. (https://www.nngroup.com/articles/mega-menus-work-well/)

2. **Hover timing is specified, and most sites get it wrong.** NN/g: the pointer must rest
   **0.5 s** before the menu opens, then open within **0.1 s**; close 0.5 s after leaving, and keep it
   open when the pointer is travelling diagonally into the panel. Baymard measures it as a
   **300–500 ms** hover delay and reports "62% of Sites Don't Have a Hover Delay"; participants at
   Appliances Online said the flicker "would probably be the main thing putting me off buying".
   (https://www.nngroup.com/articles/mega-menus-work-well/ ,
   https://baymard.com/research-articles/ecommerce-navigation-best-practice)

3. **Around ten options per group is the ceiling.** "Most participants began to feel overwhelmed when
   they were presented with more than ~10 subcategory options"; Baymard's rule: "subdivide when
   reaching around 10 categories, and aim for at least 10 products in the categories at the deepest
   level." 51% of benchmarked sites fail this. (https://baymard.com/research-articles/ecommerce-navigation-best-practice)

4. **Parent headers must be clickable.** "31% of Sites Don't Make Headers Clickable"; testers kept
   clicking the group heading to get the broad scope (e.g. all "Headphones & Audio"), and static
   text "conflicted with the expectations of the majority of participants". (same Baymard article)

5. **Mark where the user is.** "96% of Sites Don't Highlight the User's Current Scope in the Main
   Navigation" — styling the current top-level item differently is a "low-cost" fix; it matters even
   with perfect breadcrumbs, and more so on mobile where users land deep from search. (same article)

6. **Mobile: put the categories at the top level of the menu.** Nesting them under one "Shop" or
   "Products" link makes some users abandon navigation for search (33% of sites do it); on **small
   catalog sites** desktop testing showed a single "Shop" entry "wasn't any hindrance", because the
   taxonomy is less complicated. Sites with too many top-level items should show the most popular
   ones plus a "More" link. (https://baymard.com/research-articles/main-navigation-product-categories)

7. **Mobile drill-down needs an explicit "View All" at every level.** A tappable header alone, or a
   separate arrow hit area, is "overly subtle" — testers did not discover it. What works is a row
   reading "View All <category>" placed **first** in each level's list; "Only 24% Get It Right".
   Removing the lower levels on mobile "is a poor implementation". (https://baymard.com/research-articles/mobile-main-nav-view-all)

8. **Hidden (hamburger) navigation costs measurable usability, but combo is close to visible.**
   Mobile: hidden nav used in **57%** of tasks vs **86%** for combo (some links visible, rest behind
   the menu); hidden nav was **15% slower** and cut content discoverability by **more than 20%**.
   Advice: "If your site has 4 or fewer top-level navigation links, display them as visible links";
   above that, hide some and support it with in-page links, search and a footer copy of the menu.
   (https://www.nngroup.com/articles/hamburger-menus/ , https://www.nngroup.com/articles/support-mobile-navigation/)

9. **Category landing pages should lead with subcategories and thumbnails.** "38% of Sites Don't
   Feature Subcategories as the Primary Content on Intermediary Category Pages" — promotions
   outranked the sub-links and users got lost; "39% … Are Missing or Have Hard-to-Interpret
   Subcategory Thumbnails", and clear thumbnails "always" belong on these pages, sized as "visual
   labels", not product shots. Also: images that show products must link to those products. (Baymard,
   navigation article)

10. **Don't turn attributes into categories.** "79% of Sites Use Categories When Filters Should Be
    Used"; splitting e.g. jeans by fit forces users to visit several lists and they "will never find
    a suitable product". (same Baymard article)

11. **Home-page category blocks work, preferably static.** Baymard found static content sections
    combined with featured categories "performed well", versus carousels, which "can cause more harm
    than good" (31% of carousels implemented wrongly; no auto-rotation on mobile). NN/g adds that the
    home page should link straight to the primary tasks so a user who never opens the menu can still
    browse. (Baymard, navigation article; NN/g support-mobile-navigation)

12. **"Products with few items" has no direct study, only the 10-products-per-deepest-category target
    above (finding 3) plus the overcategorization warning (finding 10).** The implied advice is to
    merge thin categories or route them to a product list rather than a sub-navigation step.

## shoppy.mn

Both https://shoppy.mn/ and https://shoppy.mn/t/ returned **only the client-side app shell**: a
spinner div (`class="iLoader"`) and `<noscript>If you're seeing this message, that means
JavaScript has been disabled…</noscript>`. No category markup, no links, no group counts — so I
cannot describe how many top-level groups it has, how deep it is, or how it renders on desktop and
mobile. `/sitemap.xml` and `/robots.txt` returned empty bodies as well.

What the HTML does show: a React/GraphQL SPA (`npm.apollo`, `main.*.js`, `window.$data` absent), the
site name **"shoppy.mn - дэлхийн брэндүүд нэг дор"** ("world brands in one place"), App Store and
Play Store deep links (`mn.xenon.shoppy`), and a `#6c2699` theme colour. Inference: shoppy presents
itself brand-and-app-first, which is a different information architecture from a category tree; it is
**not** evidence about the quality of its menus, only about positioning.

## 1688.com

https://www.1688.com/ served its desktop home page with the category tree embedded in the SSR payload
(`window.$data`, components `LeftMenu` + `Category`), so this part was readable.

- **Layout:** a fixed-width vertical rail down the left of the page (CSS variables
  `--categoryWidth:190px`, `--categoryNewWidth:270px`), each row opening a flyout panel to its right.
  Classic "mega fly-out", not a horizontal top menu.
- **Depth:** three levels inside the flyout — top-level industry group → grouped second level in
  columns → third-level product-type links.
- **Scale:** the page's own meta description says it covers "**12个行业大类**" (12 industry
  macro-categories). One group (美妆个护、收纳清洁 — beauty, personal care, storage, cleaning) holds
  12 second-level groups, including 厨房整理 (kitchen organisation) with **19** third-level links
  (厨房置物架, 密封盒储物罐, 调味盒调料瓶, 冰箱收纳盒 …) and 家务清洁 with **20**.
- **What works:** the left rail is instantly scannable and the flyout keeps the page underneath;
  every level is plain links, so the whole tree is reachable without JS-only interactions.
- **What is too much:** 12 groups × 10–20 links per column is well past Baymard's ~10 threshold; it
  only works because B2B buyers arrive knowing the industry term.
- **Caveat:** parts of the embedded tree are placeholders (the literal titles `l4`/`l3` and the group
  "女装、男装、内衣" repeated 10 times in the skeleton), so treat the counts as approximate.

## Shopify list

https://www.shopify.com/uk/blog/best-ecommerce-sites now renders as **"Ecommerce Website Design: 20
Examples + Tips (2027)"**. **None of the 20 sell home, kitchen or appliance products** — they are
apparel, footwear, beauty, food, pets, luggage and art. The two with notable navigation:

- **Chubbies** — "The sidebar navigation, although different from most ecommerce website designs,
  presents a neat menu where shoppers can find their products faster and easier" (a vertical rail
  rather than a top bar).
- **Kith** — "Kith's catalog is big, but product categories are still presented in a way that lets
  you quickly explore and find what you're looking for."

Shopify's own advice in the same article: "Limit the top-level menu to the categories shoppers use
most"; "Stores with many categories can use a mega menu or category landing pages. **Avoid cascading
menus with several levels.**"

## Example shops

**IKEA** (https://www.ikea.com/gb/en/) — header carries only 5 items (Products, Rooms, Offers &
deals, Design, Services); the categories are *not* in a dropdown but in a **persistent horizontal rail
of 22 image+label tiles** directly under the header (Christmas Shop, Storage furniture, Tables &
chairs, Kitchenware & tableware, Decoration, Lighting, Laundry & cleaning, Home electronics …), each
tile a ~160 px thumbnail that scrolls sideways. Category page (…/cat/kitchenware-tableware-kt001/):
breadcrumb `Products > Kitchenware & tableware`, then **17 subcategory tiles with thumbnails**
(Food storage & organisation, Dinnerware, Cookware, Glassware, Coffee & tea, Serveware, Bakeware,
Cutlery, Knives & chopping boards, Kitchen utensils …), then promotions, "popular series" tiles and
product carousels on the same page. The home page sells by room with photo tiles (Bedroom, Kitchen,
Living room, Dining …). Mobile falls back to a hidden menu.

**Dyson** (https://www.dyson.co.uk/) — 7 top-level items (Floorcare, Hair care, Oral care, Air
treatment, Headphones, Lighting, Support). Each opens a **three-column mega menu**: "Explore
Floorcare" (6 product-type links), "More from Dyson" (help me choose, accessories, parts, batteries),
"Latest from Dyson" (two image cards). The product list ends with an explicit **"Shop all floorcare"**
link, and the home page is a **carousel of category cards with photos** (Oral care, robot vacuums,
wet floor cleaners, floorcare, hair care, air treatment, lighting). Nothing is deeper than two clicks
from the menu.

**MUJI** (https://www.muji.eu/home/cooking-and-dining/tableware) — four-level breadcrumb
`Home > Homeware > Cooking & Dining > Tableware`, an `(122) items` count in the heading, a row of five
image tiles for ranges (Stoneware, Hasami Porcelain, Everyday Tableware …) that resolve to search
queries, then a **flat row of sibling subcategory links** (Glassware, Cutlery, Utensils, Drinkware,
Food Storage, Kitchen Textiles) and the product list. Simple to read, but the "tiles" are
collections, not child categories, and the sibling row is easy to miss above the products.

## Patterns that fit a small shop with a deep tree

*(Inference — my reading of the sources above, not a finding.)*

1. **Two levels in the menu, the third only on the page.** Desktop mega menu: one column per
   second-level group (Гэр ахуйн цахилгаан хэрэгсэл, Гал тогооны цахилгаан хэрэгсэл), each column
   listing its third-level links — max ~10 per column, per finding 3. Mongolian labels are long
   ("Гал тогооны цахилгаан хэрэгсэл"), so columns beat a horizontal bar.
2. **Header = 2–4 plain top-level words** (Цахилгаан хэрэгсэл, Гэрийн бараа), the current one
   styled differently (finding 5). Menu opens on hover *and* click, 300–500 ms delay (finding 2), and
   every column heading is a link to that category's page (finding 4).
3. **"Бүгдийг үзэх" (View all) as the first row at every level**, on desktop columns and in the
   mobile menu (finding 7) — this is the cheap way to serve the shopper who wants the whole
   "Гал тогоо" list rather than a leaf.
4. **Mobile: full-screen drill-down from a single "Ангилал" button**, level by level, with a back
   arrow, the current level's name as a heading, "Бүгдийг үзэх" first and the subcategories under it.
   Not accordion-only and not a "Shop" wrapper (findings 6–8). If the menu is hidden, keep a visible
   home-page category block, search and a footer copy of the tree (finding 8).
5. **Category pages are intermediary pages:** breadcrumb, then subcategory tiles with small
   representative photos at the top, then products (finding 9). Home page: one static "Ангилал"
   grid of 6–8 photo tiles, no auto-rotating carousel (finding 11).
6. **Thin categories (1–10 products) are the real problem, and the fix is structural:** since Baymard
   targets ≥10 products at the deepest level (finding 3) and warns against attribute-categories
   (finding 10), the lead's options are to merge small leaves into one list, or to let a
   low-product category skip its own subcategory step and go straight to the product list. Either way
   do not invent a third level just to keep the tree symmetrical.

## Sources

- https://baymard.com/blog
- https://baymard.com/research/homepage-and-category-usability
- https://baymard.com/research-articles/ecommerce-navigation-best-practice
- https://baymard.com/research-articles/main-navigation-product-categories
- https://baymard.com/research-articles/mobile-main-nav-view-all
- https://www.nngroup.com/articles/mega-menus-work-well/
- https://www.nngroup.com/articles/hamburger-menus/
- https://www.nngroup.com/articles/support-mobile-navigation/
- https://www.nngroup.com/articles/mobile-navigation-patterns/
- https://shoppy.mn/
- https://shoppy.mn/t/
- https://www.1688.com/
- https://www.shopify.com/uk/blog/best-ecommerce-sites
- https://www.ikea.com/gb/en/
- https://www.ikea.com/gb/en/cat/kitchenware-tableware-kt001/
- https://www.dyson.co.uk/
- https://www.muji.eu/home/cooking-and-dining/tableware

## Could not read

- **https://shoppy.mn/ and https://shoppy.mn/t/** — returned only the SPA loading shell (spinner +
  "JavaScript has been disabled" notice). No categories, no counts; cannot judge its menus.
- **https://shoppy.mn/sitemap.xml, https://shoppy.mn/robots.txt** — empty response bodies.
- **https://www.coolblue.nl/ and https://www.coolblue.nl/en** — empty response, twice; used IKEA,
  Dyson and MUJI instead.
- **https://www.muji.eu/ (home page)** — page loaded but the header navigation did not appear in the
  extracted text; only the category page could be described.
- **Baymard Premium guidelines** (e.g. `/guidelines/261`, `/guidelines/289`) — paywalled; quoted only
  through the free articles that cite them.
