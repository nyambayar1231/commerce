# Phone-first shops: Cyrillic and Asian references

> First pass, with read-only page fetches. The browser pass, [2026-12-08-sites-mobile-browser.md](2026-12-08-sites-mobile-browser.md), corrects and adds to it: read that first.

Research date: 2026-12-08. Brief: `.ai/briefs/r-sites-mobile.md`.

Almost every large shop here is a JavaScript app that blocks non-browser reading, so each fact below
names exactly where it came from. Where a page loaded but its content is client-rendered, that is
listed under "Could not read" and I do not describe the screen.

## Shortlist

| Site | URL | Country | Why it fits | Readable |
|---|---|---|---|---|
| Kaspi Магазин (Kaspi.kz) | https://kaspi.kz/shop/ | Kazakhstan | Cyrillic, app-first, price-led, “0-0-12” instalment label, Postomat/courier delivery | Partly (shop homepage + Kaspi Гид + app listing) |
| Ozon | https://www.ozon.ru/ | Russia | Cyrillic, the tab-bar/card patterns Mongolians already know; public design write-ups | No site, yes write-ups |
| Wildberries | https://www.wildberries.ru/ | Russia | Cyrillic, card-dense listing, own typeface | No site, yes font/card analyses |
| Rakuten Ichiba | https://search.rakuten.co.jp/search/mall/ | Japan | Phone-dense card: price, shipping, points, rating+count, delivery date, shop | Yes (server-rendered HTML) |
| Lazada | https://www.lazada.co.th/ | Thailand | App-first could-be-anywhere Asian shop; cards, flash sale, payment/trust strip | Home yes, product page no |

## Kaspi Магазин

- **App-first.** The shop homepage begins with “Сканируйте, чтобы перейти в приложение Kaspi.kz”
  (https://kaspi.kz/shop/), and Kaspi Гид says that from a computer you can find goods but “для
  оформления заказа нужно будет перейти в приложение” (https://guide.kaspi.kz/client/ru/bank/security/q15724).
- **Header.** City selector “Мой город: Алматы”, search, then the category list, including
  “Бытовая техника” and “Товары для дома и дачи” (shop homepage). Categories are the first screen;
  no hero banner is in the server-rendered markup.
- **Bottom navigation.** Not verified for the shop. The app shell is a super-app; its services are
  “Магазин, Платежи, Мой Банк, Переводы, Kaspi QR, Госуслуги, Travel, Гид”
  (https://guide.kaspi.kz/client/ru/app/conditions/q1845) and everyday actions “Kaspi QR”,
  “Платежи”, “Переводы” sit on the main screen (https://digitalbusiness.kz/2024-10-15/…).
  *Inference:* navigation is action-based, not catalogue-based — a shop-only storefront should not
  copy this tab bar.
- **Price, discount, instalment.** The label is three numbers: “0-0-12” = no down payment, no
  overpayment, 12 months (https://wemake.kz/blog/rassrochka-kaspi-dlya-biznesa). Kaspi itself:
  “До 3 месяцев всегда рассрочка на товары в Магазине на Kaspi.kz”, with 6, 12 and 24-month
  “акции” (https://guide.kaspi.kz/client/ru/installment/conditions/q16684); partners enrol in
  “акции 0-0-12” automatically (https://guide.kaspi.kz/partner/ru/marketing/campaign_QR/q1294).
- **Payment.** “Kaspi Gold, Kaspi Red или Kaspi Бонусами” (q1845) — the payment *brand* is shown as
  a reason to buy, not only at checkout.
- **Card and delivery.** The Play listing promises “Сравнение цен, характеристики и отзывы”,
  “Доставка в Kaspi Postomat или домой”, “Бонусы, скидки и рассрочка”
  (https://play.google.com/store/apps/details?id=kz.kaspi.mobile). A delivery *date* promise is not
  published on the pages I could read.

## Ozon

- **Tab bar.** Five tabs; a UX audit criticises the icons: users do not understand that “лицо
  младенца — это «Профиль», яблоко — раздел Fresh, «%» — раздел с акциями”, and there is no
  wishlist in the tab bar (https://handh.ru/post/ux-audit-ozon).
- **Search.** Pinned search field at the top of the main screen, with voice and barcode scan
  (https://www.rustore.ru/prostore/kak-skachat-i-ustanovit-ozon — secondary).
- **Grid and cards.** The same audit: “Карточки товаров и категории перемешаны и находятся слишком
  близко друг к другу… товарные карточки — крупные и перегруженные”. Cards can carry **two**
  cart buttons, “доставка за 30 минут” and “сегодня”, which users mix up — the audit calls it a
  high-severity error (handh). *Inference:* Ozon shows the delivery promise per card, and showing
  one promise instead of two is the lesson.
- **Discount.** Ozon is cited as the good example of “highlight снижения цены” — showing that the
  price fell recently (https://hardclient.com/ecommerce-mobile-product-listing-cards).
- **Sticky buy bar.** Not verified.

## Wildberries

- **Card fields.** Brand is a separate field above the name; discount/price markers sit over the
  photo; other sellers' prices are shown inside the card; the seller block shows “срок работы на
  площадке, число доставленных заказов, процент выкупа и общую оценку”; price history is visible
  in the card (https://hardclient.com/wildberries). *Inference:* this is marketplace furniture —
  only the brand line, the price marker and the rating transfer to a single-seller shop.
- **Sticky buy bar.** “Кнопка «Добавить в корзину» обычно закреплена внизу экрана и остаётся
  видимой при прокрутке” (https://net-zona.vercel.app/… — low-quality SEO page, treat as weak).
- **Fonts.** Inter, WB Sans, Hauss, with Segoe UI / Arial / Roboto as fallbacks, 16 fonts detected
  (https://wtfont.app/site/wildberries.ru). The design system is called “Ритм”, three levels:
  primitives (tokens) → abstractions → exported components (https://setka.ru/posts/019a95dd-…,
  summary of a Wildberries talk).

## Rakuten Ichiba

Read from the server-rendered search page for 炊飯器 (rice cookers),
https://search.rakuten.co.jp/search/mall/%E7%82%8A%E9%A3%AF%E5%99%A8/. One card carries, in order:

- full multi-line title, no truncation (titles run 100+ characters);
- `37,800円`, then `送料無料` (free shipping), then `343ポイント(1倍)` (points earned);
- variant chips (`5.5合`, `10合`), `+0`;
- `4.57(233件)` — rating with review count, linked straight to the review page;
- `12/9 8:00までの注文で最短12/11お届け` — “order by 8:00 on 12/9, arrives 12/11 at the earliest”;
- SALE tags, a “最強翌日配送” (fastest next-day) badge, and the shop name
  (`タイガー キッチン館 楽天市場店`) as the seller line;
- `同じ商品を安い順で見る` — “see the same item, cheapest first”.

Sorting is by “安い順(価格＋送料)” — cheapest *price plus shipping*. Mobile web/JS app layout not
verified.

## Lazada

- **Home.** “SAVE MORE ON APP” interstitial; category rail (Mobiles, Storage Bins & Baskets…);
  Flash Sale with countdown; LazMall block “Shop 100% authentic products”; app rating “4.8 Rated”
  (https://www.lazada.co.th/).
- **Cards.** Image, very long product name, `฿540.00`, struck-through `฿600.00`, `-10%`,
  `Free Delivery` marker, LazMall chip (same page).
- **Trust strip (footer).** Payment methods: cards, Visa, Mastercard, JCB, UPI; Delivery services:
  LEX, FLASH, J&T Express, Thai Post; “Verified by” ISO and PCI DSS images (same page).
- **Product page.** Server HTML contains only brand, attribute and quantity — price, instalment,
  delivery date and buy buttons are client-side; not verified.

## Cyrillic typography

- **Ozon.** Buyer site used `GTEestiPro`, e.g. small buttons `14px / line-height 20px / weight 500`
  (https://habr.com/ru/companies/ozontech/articles/877452/, Ozon Tech, 2025). In June 2025 Ozon
  switched the marketplace to **Onest** (https://www.linkedin.com/posts/revoloshin_…); detected as
  the main face, weights 400 and 700, fallback Arial (https://wtfont.app/site/ozon.ru). Onest is
  OFL — free to self-host.
- **Wildberries.** Inter + WB Sans + Hauss, fallbacks Segoe UI/Arial/Roboto (wtfont).
- **Kaspi.** Font not verified.
- **Base size.** The only measured number is Ozon's 14px for small UI text (Habr). *Inference:*
  14px is the floor, not the body size; for 30–50-year-old readers on phones, set body at 16px and
  card prices at 20–24px.
- **Long names.** Rakuten and Lazada let names wrap 2–4 lines with no clamp; Wildberries puts the
  brand on its own line so the name can be shorter (hardclient). *Inference for Homely:* brand/brand
  line + name clamped to 2 lines on cards, full name on the product page.
- **Cyrillic coverage.** Mongolian needs Ө/Ү. Neither wtfont page proves those glyphs; check the
  font's character map before choosing (Onest and Inter are the candidates).

## Trust signals

| Signal | Seen at | Worth copying for a single seller? |
|---|---|---|
| Rating + review count on the card (`4.57(233件)`) | Rakuten | Yes — the cheapest trust signal there is |
| Review-count filter (“4.5〜”) | Rakuten search | No |
| Seller badges, % выкупа, seller rating | Wildberries, LazMall (“100% authentic”) | No — marketplace-only |
| “Same item, cheapest first” | Rakuten | No |
| Payment logos in the footer | Lazada (Visa/MC/JCB/UPI) | Yes — but with **QPay**, not card logos |
| “Verified by ISO / PCI DSS” | Lazada | No |
| Returns promise (“hassle-free returns”; Kaspi “Возврат товара” section) | Lazada, https://guide.kaspi.kz/client/ru/shop/returns/general | Yes — state the return window in one line |
| Delivery date per card | Rakuten | Yes |
| Installment label `0-0-12` | Kaspi | Only if we actually offer a split payment |

## What to borrow for Homely

*Inference, ranked by effect per unit of work:*

1. **One delivery promise, on the card and under the buy button.** Rakuten: “order by 8:00 →
   arrives 12/11”. Ozon shows two per card and its own audit calls it high-severity — copy the
   single-promise version.
2. **A five-item bottom bar with words, not only icons.** Ozon's unlabelled icons are its most
   criticised element (handh). Mongolian labels are short: Нүүр · Ангилал · Сагс · Миний.
3. **Card anatomy, fixed order:** photo → 2-line name → price (big) → struck old price + `-N%` →
   rating + review count → delivery line. Verified in this order at Rakuten and Lazada.
4. **Price hierarchy with a payment brand under it.** Kaspi makes Kaspi Gold/Red/Bonuses a visible
   line under the price; Homely's equivalent is QPay — one line, same place, on the card and the
   product page.
5. **A four-line trust block on the product page:** rating + count, return window, QPay logo,
   a real address/phone. Take the review window from Rakuten's card-level rating and Kaspi's
   returns page, drop every marketplace badge.

Two things *not* to copy: Rakuten/Wildberries price-history and “cheaper elsewhere” (needs
competitor data we do not have), and Kaspi's action-based super-app tab bar (bank, payments,
transfers) — our storefront is one shop, not an app suite.

## Sources

- https://kaspi.kz/shop/
- https://guide.kaspi.kz/client/ru/bank/security/q15724
- https://guide.kaspi.kz/client/ru/app/conditions/q1845
- https://guide.kaspi.kz/client/ru/installment/conditions/q16684
- https://guide.kaspi.kz/partner/ru/marketing/campaign_QR/q1294
- https://guide.kaspi.kz/client/ru/shop/returns/general
- https://play.google.com/store/apps/details?id=kz.kaspi.mobile
- https://digitalbusiness.kz/2024-10-15/tak-li-horosh-superapp-kaspi-sravnili-tseni-na-bileti-poobshchalis-s-podderzhkoy-oformili-ip/
- https://wemake.kz/blog/rassrochka-kaspi-dlya-biznesa
- https://habr.com/ru/companies/ozontech/articles/877452/
- https://www.linkedin.com/posts/revoloshin_ozon-marketplace-has-switched-to-a-new-font-activity-7343882948888121345-do3S
- https://wtfont.app/site/ozon.ru
- https://wtfont.app/site/wildberries.ru
- https://handh.ru/post/ux-audit-ozon
- https://hardclient.com/ecommerce-mobile-product-listing-cards
- https://hardclient.com/wildberries
- https://setka.ru/posts/019a95dd-0b9f-7a30-907b-59baa546f86b
- https://net-zona.vercel.app/articles/k/ka/kak-vyglyadit-prilozhenie-wildberries.html
- https://search.rakuten.co.jp/search/mall/%E7%82%8A%E9%A3%AF%E5%99%A8/
- https://www.rakuten.co.jp/
- https://www.lazada.co.th/

## Could not read

- `https://m.ozon.ru/`, `https://www.ozon.ru/` — “Too many redirects (more than 10)”; no HTML returned.
- `https://www.ozon.ru/travel` — loaded via wtfont only as a font sample; the marketplace itself unreadable.
- `https://www.wildberries.ru/` — HTTP 498 (anti-bot).
- `https://m.wildberries.ru/` — transport error, no response.
- `https://market.yandex.ru/` — Yandex SmartCaptcha (“Are you not a robot?”).
- `https://www.coupang.com/` and `https://m.coupang.com/` — HTTP 403.
- `https://shopee.sg/`, `https://shopee.co.id/` — empty response body.
- `https://main.m.taobao.com/` — returned only a Taobao marketing/SEO page; no shop UI.
- `https://kaspi.kz/shop/c/home%20equipment/` — page loads but the listing is client-rendered (only the header came back).
- Kaspi Гид article bodies (delivery, conditions) — accordion questions render, answers are loaded by script; only headings were readable.
- `https://www.lazada.co.th/products/pdp-i284162123-s462296754.html` — product page HTML has brand and attributes only; price/instalments/delivery/buy bar are client-side.
- `https://wtfont.app/site/kaspi.kz` — 404, so Kaspi's font is unverified.
