# Home and kitchen shops with their own look

> First pass, with read-only page fetches. The browser pass, [2026-12-08-sites-home-browser.md](2026-12-08-sites-home-browser.md), corrects and adds to it: read that first.

Researched 2026-12-08 for PLAN M17.1 (brief `.ai/briefs/r-sites-home.md`). All values below are
copied from the shops' own CSS/HTML unless marked "Inference".

Note on Shopify's list: its 20 "best ecommerce sites" contain no household/kitchen retailer (closest
is Verve Coffee Roasters, a coffee brand). Nothing from that list entered the shortlist.

## Shortlist

| Site | URL | Country | Price level | Why it fits a low-price home shop | Pages readable |
|---|---|---|---|---|---|
| MUJI | https://www.muji.us/ | Japan (US store) | Everyday | Quietest type system of the five; one red for links, long one-line captions, no decoration — cheap goods shown calmly | yes (home + `theme.css`) |
| IKEA | https://www.ikea.com/us/en/ | Sweden | Everyday / lowest | Price is printed as a sentence ("Price $ 19.99", "Regular price $ 24.99", "20% off, save $5.00"); real design system (Skapa) with tokens | yes (home + Skapa tokens) |
| Flying Tiger Copenhagen | https://flyingtiger.com/ | Denmark | Cheap | Black-and-white chrome + colour-block photography; sells by price band ("Gifts under €5") | yes (home + CSS) |
| Our Place | https://fromourplace.com/ | USA | Mid (sale-led) | Kitchen appliances like ours; warm dark-ink-on-cream palette instead of tech black/white; strong sale framing | yes (home + CSS) |
| Daiso (Standard Products) | https://jp.daisonet.com/pages/standardproductsec | Japan | Ultra-low | Price tiers 100–1500 yen, price always shown with tax, 52,381-SKU catalogue as a selling point | yes (text only, no CSS) |

## MUJI

Sources: https://www.muji.us/ · https://www.muji.us/cdn/shop/t/1040/assets/theme.css

**Visual language.** Links/selected states only: `a{color:#7f0019}` (hover `#700016`); text `#000`;
secondary `#4d4d4d`; cards `border:1px solid rgba(128,128,128,.16);box-shadow:0 1px 4px #8080801c`.
Fonts: headings, nav and buttons **Roboto Condensed** 400/700 (`letter-spacing:.02em` headings,
`.01em` nav); body **Roboto** 400. Sizes (`:root`): heading-1 `1.8375rem` (29.4px), section heading
`1.3125rem` (21px), body `.875rem` (14px), body-small `.8203rem`, button-small `.765625rem` (12.25px);
h1 base `26px` mobile / `30px` ≥1080px. Buttons: `border-radius:3px; padding:.625rem 1rem; 700;
Roboto Condensed`. Container 1400px, gutter 25px desktop. Prices: not read (see "Could not read").

**Home, top to bottom.** 1) header: logo, "All categories" select, two-row nav, Rewards/Wishlist/
Login. 2) hero carousel, 2 slides, one-line caption + one or two text links ("Effortless Everyday
Wear" → Shop Women's / Shop Men's). 3) six square category tiles. 4) three text-only link tiles.
5) second hero carousel, 3 slides. 6) "Discover What's New": six image tiles with product names.
7) trademark image band. 8) Get Help / About / Top Searches / Follow / newsletter. 9) footer.
Photos: hero and "Discover" are full-bleed lifestyle shots, product names as captions only
(inference from alt text).

**Signature details.** (a) One red for one job — every link and every selected checkbox is `#7f0019`,
nothing else is coloured. (b) Headings in condensed type at low weight, so long lines stay calm.
(c) Copy is a verb phrase, never a slogan: "Made for Layering", "Pack, Store, Organize", "Gather
Around", "Your Place to Recharge", "Thoughtful Gifts, Made Simple".

## IKEA

Sources: https://www.ikea.com/us/en/ ·
https://www.ikea.com/global/assets/dwf/nav/Header-Pzsxjj1A.css ·
https://www.ikea.com/global/assets/fonts/en/fonts.490a082e.css

**Visual language (Skapa tokens, `:root`).** Brand blue `#0058A3` (0,88,163), brand yellow `#FFDB00`
(255,219,0), family blue `#007CC1`, lower-price/time-limited red `#CC0008`, caution `#F26A2F`.
Text `#111111` / `#484848` / `#767676`; surfaces `#FFFFFF` / `#F5F5F5`; borders `#DFDFDF`.
Buttons: primary fill `#111111` (hover `#333333`), secondary `#F5F5F5`, emphasised blue `#0058A3`.
Radius: chips `4px`, badges `2.125rem` pill, **room images arch `64px 64px 0 0` / `0` / `64px`**.
Font `--ikea-font: "Saudi Riyal","Noto IKEA","Noto Sans JP","Noto Sans KR","Noto Sans SC","Noto Sans
TC","Noto Sans","Roboto","Open Sans",system-ui`. Scale: body-m 14px/1.5, body-l 16, heading 18/24/32,
display 40/56/72, label-xs 10px uppercase, label-m 14/700.

**Home, top to bottom.** utility bar → logo + Products/Rooms/Deals/Design & ideas/Services + search
+ "Hej! Log in or sign up" → skinny banner "Join IKEA Family today for free!" → H1 "Welcome to IKEA
USA" → offer carousel ("IKEA Family price / 20% off all dining chairs thru 12/21*") → deals listing
→ last-chance banner → **"Today's best deals"** with filter chips (IKEA Family offers / In-store offer
only / Last chance / Our lowest price) and product cards → editorial 3-up → "Discover what's new"
carousel → new arrivals + Style Guide + "Home essentials for under $10" → "Right now at IKEA" →
"Inspiration for every room" (arch-cropped room tiles) → Instagram UGC → services → support links →
sustainability → recalls → "Load more" ideas → SEO paragraph → footer.

**Prices.** Rendered as text: `Price $ 870.00`; on sale, `Price $ 19.99` then `20% off, save $5.00`
then `Regular price $ 24.99` then `Price valid Dec 1, 2026 - Dec 21, 2026 or while supply lasts`.
The label word "Price" is part of the price. Old price is a separate sentence, not colour-only.
Photos: home = styled rooms (files `PH…jpg`), list = product on plain ground (`images/products/…_s5.jpg`).

**Signature details.** (a) Price as a claim you can check — always the amount plus what you save plus
the validity window. (b) Alternating arch-square radius on room tiles, so a grid of photos reads as
IKEA. (c) Voice is plain and slightly jokey: "Every saving helps. Get more for less", "'Tis the
season for our Swedish Christmas Julbord Buffet!", product names always uppercase (BILLY, BESTÅ).

## Flying Tiger Copenhagen

Sources: https://flyingtiger.com/ · https://flyingtiger.com/cdn/shop/t/296/assets/base.static.css ·
…/component-price.static.css · …/bundle.main.css

**Visual language.** Chrome is black on white: logo palette is `#000000` only; text `#000`;
secondary `#707070`/`#787878`; borders `#dadada`/`#cbcbcb`; disabled `#f4f4f4`. Buttons: fill `#000`,
label `#fff`, `border:2px solid transparent`, `border-radius:var(--buttons-radius)`, font
`AvenirNextWorldDemi` `.75–1rem`/500, hover `#232020`. Fonts: **AvenirNextWorld Regular / Medium /
Demi** (inputs and nav use Regular/Medium). Page width 1440px. Price: `.price{font-size:1.6rem;
letter-spacing:.1rem}`; sale block `.price--on-sale .price-item--regular{text-decoration:line-through;
color:rgba(var(--color-foreground),.75);font-size:1.3rem}` — i.e. old price smaller, greyed, struck.
One accent colour: `#e31b23` appears only on the wishlist count badge.

**Home, top to bottom.** free-shipping + "TREASURE DAYS: Selected items under 5€" strip → header
(menu, search, country, wishlist, cart) → H1 "For everyone on your list — Need a gift for Secret
Santa or grandma? We've got it" → "Shop our favourites": one wide banner, then a two-row carousel of
16 square category tiles → **"Gifts by price"** (under €3 / €5 / €10 / €15 / €15+) → two-up banners
(wrapping, gift guides) → "Stocking fillers for everyone" → "Shop by category" (6 photo tiles) →
"Trending now" → footer with brand statement and payment icons.

**Signature details.** (a) Price bands as a navigation system, with the band drawn as a graphic
(`EUR_5.png`), not text. (b) Colour lives in the photography only; every UI element is black/white.
(c) Voice: "Halløj! We are a variety retailer rooted in Danish design… serious care put into joyful
things, at prices anyone can say yes to"; "Nordic charm, with a twist"; "Create, paint, repeat";
"These products are here today and may even be gone tomorrow."

## Our Place

Sources: https://fromourplace.com/ · https://fromourplace.com/cdn/shop/t/4756/assets/critical.css ·
…/fonts.css

**Visual language.** Ink `#35312e` on cream: body `color:#35312e; font-family:Plaid-XS-Web,Arial;
font-size:100%; line-height:1.7`. Creams `#fcfaf6`, `#f7f3ec`, `#fbfaf5`; orange `#d37657` and
`#af5d3e` (secondary CTA), navy `#262c4d` (overlay), borders `#e6e6e6` / `#cdb8b4`. Fonts: **Plaid XS
/ L / XL** for UI and body, **Cheltenham (serif)** for display (`.geolocation-modal-title
{font-family:CheltBTBolCon;font-size:40px;line-height:58px}`), Calibre for some labels. Buttons
`.button__main{background:#35312e;color:#fcfaf6;border-radius:4px;height:46px (54px ≥750px);
font-size:14px;text-transform:uppercase}`; utility `.fs-140`/`.fs-230` exist for oversized numerals.
Prices: not read.

**Home, top to bottom.** announcement carousel (refer-a-friend, rewards, "HOLIDAY SALE: Up to 45% off
Sitewide*") → header nav (Holiday Sale, Cookware, Bakeware, Appliances, Tableware, Kitchen Tools,
Gifts) → hero "Holiday Sale: Save up to 45% Off*" + Shop sale / Shop gifts → four category tiles with
a `sale` flag → product shelf with tabs (Best Deals / Holiday Sets / View All) → split hero "Limited
Drop — Introducing the Electric Grill" + PRE-ORDER → trust row (Free shipping $135+ · 100 Day Trial ·
Free Returns) → "Holiday Gift Guides" (Under $50 / $100 / $200 / Over $200) → newsletter → footer.

**Signature details.** (a) Warm dark ink instead of black, so the shop reads "home", not "electronics".
(b) Serif for statements, sans for facts — a two-voice page. (c) Copy talks about people and
consequences: "Designed to bring people together", "Sear seriously with all-electric power and
simple one-dial control, no propane or charcoal required", "No spam, ever. Seriously."

## Daiso

Source: https://jp.daisonet.com/pages/standardproductsec (their "Standard Products" tier page)

**Visual language.** No stylesheet readable; from markup only: product price is always a pair —
`300円(税込330円)`, `1,000円(税込1,100円)` — list price plus tax-inclusive price on one line. Price
tiers in use: 100 / 200 / 300 / 500 / 700 / 1000 / 1500 yen. Three brand marks share one header row
(ダイソー / STANDARD PRODUCTS / THREEPPY), each with its own logo art, and the section carries the
product count next to search: `取り扱い商品数：2121件`. Product cards are white cut-outs with a `NEW`
badge; the ranking block prints `1位`–`5位` medallions.

**Sections, top to bottom.** logo strip + news notice → search with catalogue count → account /
wishlist / cart / FAQ icons → brand title "STANDARD PRODUCTS" → row of ~10 square category banners →
"New Item" grid (NEW + price pair) → "RECOMMEND" banner + grid → "RANKING" grid with medallions →
"MADE IN JAPAN" maker stories, each one line ("ものづくりの町、新潟県 燕市でつくるベーシックな
カトラリー") → 18-category grid → Instagram band → brand tabs + social + footer.

**Signature details.** (a) Two-number price (before/with tax) as a fixed habit — useful where the
currency has no decimals but the rule must stay visible. (b) Rank medallions as the only decoration
on a card. (c) The catalogue itself is the promise: the SKU count sits beside the search box.

## Signature details worth borrowing

- **Price as a sentence, not a sticker** (IKEA): amount, then what you save, then until when. Works
  without decimals, so it fits MNT.
- **One colour, one job** (MUJI `#7f0019` links only; Flying Tiger `#e31b23` badge only; IKEA red
  `#CC0008` for lower prices only). A shop with one owned accent is hard to mistake for a template.
- **A shape that repeats** (IKEA's alternating 64px arch; Our Place's 4px radius on a 54px capsule-less
  button). Pick one radius and let it recur on cards, images and buttons.
- **Black/white chrome + coloured photography** (Flying Tiger) — the cheapest way to look designed
  when product photos are the only variable.
- **Condensed, low-weight headings** (MUJI Roboto Condensed 400) — handles long words and long
  category names without shouting.
- **Price tiers shown as a band** (Flying Tiger under-€5; Daiso 100–1500 yen) — a "under 100,000₮"
  row is the same idea in MNT.

## Fit for a low-price Mongolian shop (Inference)

- **Best base: MUJI.** Roboto Condensed already carries Cyrillic; 14px body with 1.5 line-height,
  small headings and a single red link colour survive long Mongolian words in a narrow phone column.
  Its weakness: almost no help with price emphasis, which is our main argument.
- **Best price language: IKEA.** Copy the three-line price block and the filter chips ("Хамгийн
  хямд" / "Хямдрал"), but not the 10px uppercase label — uppercase Cyrillic in Mongolian
  (`ХЯМДРАЛ`) is wide and gets ugly at small sizes.
- **Flying Tiger's chrome** (black text, white ground, black filled buttons, one red accent) is the
  safest way to keep a low-price catalogue from looking cheap; its colour comes from photos we do
  not have yet.
- **Our Place's warm palette** is attractive but its uppercase, letter-spaced 14px buttons break
  first with Cyrillic ("ТАГТ ОРОХ" ≈ 9 characters at 0.1em tracking on a 360px screen). Borrow the
  ink colour (`#35312e` instead of `#000`) rather than the whole system.
- **Daiso's density** (rank medallions, SKU count, two-number price) suits a 30–50 phone shopper
  deciding on price, but its lack of lifestyle photography gives no reason to browse — the opposite
  of what the owner is asking for.
- Ranking for our case: **MUJI (structure) + IKEA (price) + Flying Tiger (chrome)**, with Our Place
  supplying warmth and Daiso only the price-band row.

## Sources

https://www.shopify.com/uk/blog/best-ecommerce-sites
https://www.muji.us/
https://www.muji.us/cdn/shop/t/1040/assets/theme.css
https://www.ikea.com/us/en/
https://www.ikea.com/global/assets/dwf/nav/Header-Pzsxjj1A.css
https://www.ikea.com/global/assets/fonts/en/fonts.490a082e.css
https://flyingtiger.com/
https://flyingtiger.com/cdn/shop/t/296/assets/base.static.css
https://flyingtiger.com/cdn/shop/t/296/assets/component-price.static.css
https://flyingtiger.com/cdn/shop/t/296/assets/bundle.main.css
https://fromourplace.com/
https://fromourplace.com/collections/appliances
https://fromourplace.com/cdn/shop/t/4756/assets/critical.css
https://fromourplace.com/cdn/shop/t/4756/assets/fonts.css
https://jp.daisonet.com/pages/standardproductsec
https://www.miniso.com/
https://api.microlink.io/?url=https%3A%2F%2Ffromourplace.com&palette

## Could not read

- https://www.kmart.com.au/ — HTTP 403 (blocked).
- https://www.nitori-net.jp/ec/ — request timed out.
- https://www.muji.com/jp/ja/store — request timed out (Japanese storefront).
- https://jp.daisonet.com/ — loads, but the output is the mega menu only; home hero order unknown.
- https://fromourplace.com/collections/appliances — loads, but product grid is client-rendered; only
  the nav and FAQs came through, so no list-page price/photo facts.
- Price styling for MUJI and Our Place: their price rules sit past the readable part of
  `theme.css` / `tailwind.app.css`; not quoted.
- https://api.microlink.io/ — rate-limited (429) after two calls, so one palette lookup was skipped.
