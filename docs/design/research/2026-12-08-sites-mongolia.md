# Mongolian online shops

> First pass, with read-only page fetches. The browser pass, [2026-12-08-sites-mongolia-browser.md](2026-12-08-sites-mongolia-browser.md), corrects and adds to it: read that first.

Research for Homely (M17.1), 2026-12-08. Read-only page fetches; no forms, no sign-ins, no purchases.

## Shortlist

| Site | URL | What it sells | Readable |
|---|---|---|---|
| Shoppy | https://shoppy.mn | Marketplace: fashion, appliances, home goods, Korean/Korean-coded imports | Yes on product pages; homepage HTML is a shell (search index only) |
| Nomin (Номин) | https://nomin.mn | Groceries + "Цахилгаан бараа" + "Гэр ахуй" + furniture | Yes |
| Emart (Имарт) | https://emartmall.mn (emart.mn does not resolve) | Grocery + appliances + small furniture + home | Yes |
| BSB (БСБ Коммерс) | https://bsb.mn | Appliances, computers, phones, home/office furniture | Partly — prices and category grids are JS ("Loading...") |
| Arina | https://arina.mn | Appliances first (vacuums, washing machines, air purifiers, kitchen), plus furniture | Yes |
| PC Mall | https://pc-mall.mn | Phones, TVs, washing machines, fridges, small kitchen appliances | Yes |
| Hunnu Store | https://hunnustore.shop | Xiaomi/Aqara smart home, purifiers, robot vacuums, washing machines | Yes |

Dropped: ecart.mn (empty categories, 0 products — https://ecart.mn), onmart.mn (grocery-led), skymall.mn (phones-first; used only as a delivery-price example).

## Shoppy

- Prices: `81,400 ₮` current, `111,670 ₮` original, labelled `Хямдарсан үнэ` / `Анхны үнэ`, `-27.11%`, `Хэмнэлт: 30,270 ₮`, plus a countdown `Хямдралын хугацаа дуусахад`. Plain comma + space + ₮ — https://shoppy.mn/products/sf-6099-0d510474-6888-472b-addc-4d5f79ecef4e
- Delivery: per-product promise `Энгийн 24-48 цагт хүргэнэ`; Korean warehouse orders `14 - 21 хоногт хүргэгдэнэ`. Shop-wide fee/threshold lives in Terms §6, which renders as a table of contents only — not readable. Filters include `Төлбөртэй хүргэлттэй` / `Хүргэлттэй` — https://shoppy.mn/terms
- Payment: `storepay shoppy`, `Simple Buy`, `Урьдчилгаагүй · Шимтгэлгүй · 24 хүртэл хуваа`, `Одоо ав, дараа төл`, and ХХБ leasing `Уртаар 30 сая 30 сар`.
- Sign-in: only `Нэвтрэх` next to `Ваучер / Хэтэвч / Үзсэн / Хадгалсан / Сагс`. No Facebook/Google/Toki button seen in the HTML.
- Support: `Тусламж`, `Сэтгэгдэл үлдээх`, phone +976 77778985, Instagram/Facebook/YouTube/LinkedIn icons — https://shoppy.mn/products
- Labels: `Сагсанд нэмэх`, `Худалдан авах`, `8 ширхэг бэлэн байна`, `Уучлаарай, барааны үлдэгдэл дууссан байна`, `Төстэй бараа`.

## Nomin (Номин)

- Prices: `69’680₮` with a **right single quote as thousands separator**, ₮ glued on; old price on the next line `89’990₮`, `-22%`, then `Хэмнэлт - 20,020₮`. Volume tiers: `2-с дээш: 64’970₮`. — https://nomin.mn/p/1002199
- Delivery: four chips in the header, always visible: `72 цаг Энгийн`, `4 цаг Экспресс`, `Орон нутаг`, `Очиж авах`. Terms say `Захиалга баталгаажсанаас хойш 48 цагийн дотор`, free over `199,000 төгрөгөөс дээш`, else `8,000₮`; a km-zone table for Express (0–3 км `10,000₮`, 3.1–5 км `3,000₮`…) — https://nomin.mn/tos
- Payment: every product shows `Төлбөрийн нөхцөл` + `Нэг удаагийн төлөлт ₮ 17’493` with `✦ 0% Хүү ✦ 0₮ Шимтгэл ✦ 0₮ Урьдчилгаа`. Terms name financing `store pay, toki, omni`.
- Sign-in: `Нэвтрэх` / `Хэрэглэгч`; the form has `Нууц үг сэргээх`, `Үргэлжлүүлэх`, `Шинээр бүртгэл үүсгэх`, `Эсвэл Upoint-р нэвтрэх` (loyalty login). — https://nomin.mn/sign-in
- Support: chat widget (`chatbot`), `1800-2888`, info@nomin.mn, Facebook/Instagram.
- Labels: `Сагсанд хийх`, `Худалдаж авах`, `Ангиллаар худалдан авах`, `Төстэй бүтээгдэхүүн`, `Сагс Нийт: 0 бараа`.

## Emart

- Prices: `3,849,000 ₮ 3,399,900 ₮` (comma, space, ₮; new price second, struck-through visually), discount only as a `label 12 %` badge, ratings `0.0 (0)`, and a `notdelivery` marker on many grocery SKUs. — https://emartmall.mn
- Delivery: link `Хүргэлтийн нөхцөл` at /info/2 renders only the page title (JS) — could not read. Visible promise words: `Гэртээ хүргүүлэн аваарай`, `Захиалаад хүргүүлээд аваарай`. Returns: `72 цагийн дотор` — https://emartmall.mn/info/41
- Payment: no payment logos or instalment strip in the HTML; the cart (`emartmall.mn/cart`) and `Нэвтрэх` are the only header actions.
- Sign-in: `Нэвтрэх` (one link). Support: `76110101`, online@e-mart.mn, `Санал хүсэлт`, `Тусламж`.
- Labels: `Хямдралтай цахилгаан бараа`, `Илүү чанарыг илүү хямдаар`, `Сагс`, `Хайлтын үр дүн … бараа олдлоо`, `Шүүж харах`.

## BSB (БСБ)

- Prices: `100,000 ₮` on gift cards, but product pages render the price slot as `~ / сар` while `Loading...` — the real price never appears without JS. — https://m.bsb.mn/products/by-code/BSB-FW-1408MWIH
- Delivery: `🚚 ХҮРГЭЛТ ҮНЭГҮЙ` in the header of every page, with **no fee, threshold or timing stated**; category pages also show `Уншиж байна ....` instead of products. — https://bsb.mn/categories/washing_machine
- Payment: the product page is a financing catalogue: `4 хуваахүү, шимтгэлгүй` (4 instalments), `Storepay` (`2-6 хуваагаад хүүгүй 30-90 хоногийн хугацаанд`), `PocketZERO` (`6 хувааж төл`), `ArdPay`, Khan Bank app loan (`1.25% - 1.3%`), Golomt `Digital Leasing` (30 сар), plus `Онлайн лизинг` in the footer.
- Sign-in: `Нэвтрэх / Бүртгүүлэх`. Support: `7510-8585 · 8020-8585 · 8515-8585`, ebsb@bsb.mn, fb/ig/msngr/yt icons, `💬 Санал хүсэлт`.
- Labels: `Сагслах`, `Таны сагс`, `Хайлт хийх`, `Онлайн зээлийн үйлчилгээ`, `Холболт суурилуулалтын үйлчилгээ`.

## Arina

- Prices: `429,900₮`, savings as a red prefix `-300,000₮` and `Хэмнэлт: 70,000₮`, monthly figure on every card `Сарын төлөлт: 40,154₮` with `Зээл судлуулах`. — https://arina.mn/products/6/1
- Delivery: cart states `Хүргэлт: үнэгүй` (no threshold shown); 6 UB branches + 22 countryside branches. — https://arina.mn/cart
- Payment: `Хаан банк` (12 сар хүртэл), `Numur Лизинг` (`Хүүгүй, шимтгэлгүй 5 хувааж төлөх`), `Соно сонгодог зээл`, `Голомт банк`, `PayOn - LeaseOn`, `NetPay`, `Pocket - урьдчилгаагүй, шимтгэлгүй`, `Storepay`.
- Sign-in: `Хэрэглэгч` account link; support `72724499, 95951199`, info@arina.mn, `Чатаар холбогдох`, floating `AI туслах`.
- Labels: `Үнийн мэдээлэл`, `Хямдрал`, `Нийт`, `Сагс`, `Онлайн зээл`.

## PC Mall

- Prices: `2,389,900₮` beside struck `2,704,900₮`, `-12%`, and financing `126,357₮ лизинг сард`. — https://pc-mall.mn
- Delivery: only a `Хүргэлт` link (v2.pc-mall.mn/delivery — transport error, unread). Nothing about fee or time on the homepage.
- Payment: `Зээлийн эрх: Тооцоолох`, `Лизингийн мэдээлэл`, `ХХБ цахим зээл` — no QPay card shown.
- Sign-in: `Нэвтрэх`; support `7575-3535`, eshop@pcmall.mn, `Чатаар холбогдох`.
- Labels: `Миний сагс (0)`, `Таны сагс хоосон байна. Дэлгүүр үзэх`, `Check Order Status` (English among Mongolian).

## Hunnu Store

- Prices: `2,850,000₮` with discount as `−40%` prefix; no spacing before ₮. — https://hunnustore.shop
- Delivery: `Хүргэлт, суурилуулалт багтсан` in the promo block; a `Хүргэлтийн мэдээлэл` page exists (not opened).
- Payment: footer badges and copy `Төлбөрийн сонголт QPay · Pocket · StorePay*` (asterisk = "check at checkout").
- Sign-in: `Нэвтрэх`; support `7070-7072`, sales@hunnustore.shop, phone-first (`Хүргэлт Баталгаа 7070-7072` in the top bar).
- Labels: `Бүх ангилал`, `Сагс`, `Дэлгэрэнгүй`, `Хямдрал үзэх`.

## Copy glossary

| English | Mongolian used | Which shops |
|---|---|---|
| cart | `Сагс` / `Таны сагс` / `Миний сагс` / `Сагс харах` | nomin, shoppy, arina, hunnustore / bsb / pc-mall / bsb |
| checkout action | `Худалдаж авах`; `Худалдан авах`; `Сагслах`; `Захиалга баталгаажуулах` | nomin / shoppy, pc-mall / bsb / skymall |
| sign in | `Нэвтрэх` (every site); `Хэрэглэгч` | all; nomin and arina also `Хэрэглэгч` |
| register | `Бүртгүүлэх`; `Шинээр бүртгэл үүсгэх` | bsb / nomin |
| delivery | `Хүргэлт`, `Хүргэлтийн нөхцөл` | all |
| in stock | `8 ширхэг бэлэн байна`; `Үлдэгдэл: 17` | shoppy / bsb, shoppy |
| sold out | `Уучлаарай, барааны үлдэгдэл дууссан байна` | shoppy |
| add to cart | `Сагсанд нэмэх`; `Сагсанд хийх`; `Сагслах` | shoppy / nomin / bsb |
| buy now | `Худалдан авах`; `Худалдаж авах` | shoppy / nomin |
| search | `Хайлт хийх`; `Хайх` | bsb / arina (`Хайх`), emart (icon only) |
| sale / old price / saving | `Хямдрал`, `Анхны үнэ`, `Хуучин үнэ`, `Хэмнэлт` | shoppy/nomin/emart; skymall; shoppy/nomin/arina |
| instalment | `Сарын төлөлт`, `Зээл судлуулах`, `Урьдчилгаагүй`, `Хүүгүй`, `Шимтгэлгүй` | arina; arina; shoppy/bsb; shoppy/bsb |

## Shared conventions

- **Price format splits three ways**: `81,400 ₮` (space) on shoppy, emart, bsb, pc-mall; `429,900₮` (no space) on arina, hunnustore; `69’680₮` with an apostrophe separator on nomin. ₮ always after, never before. No shop writes "төгрөг" on the card; only that word appears in legal copy (`199,000 төгрөгөөс дээш`).
- **Discount display is always three-part**: struck original + percentage badge + explicit saving (`Хэмнэлт`), often with a countdown on shoppy.
- **Free-delivery thresholds are the norm**: nomin `199,000₮` else `8,000₮`; bsb `ХҮРГЭЛТ ҮНЭГҮЙ` unconditionally; arina `Хүргэлт: үнэгүй`; skymall `5.000₮` inside UB, `24 цагийн шуурхай`, `Орон нутаг 3-5 хоног`; ecart `50,000₮-аас дээш үнэгүй хүргэлт`. Timing claims cluster at 24–72 hours in UB.
- **Payment is QPay-first, then "buy now, pay later"**: QPay (all banks + SocialPay, Pocket, MonPay, HiPay, Toki — https://qpay.mn), then Storepay/Pocket/Numur/Sono/Khan/Golomt leasing. Instalments carry the same visual weight as the price (arina, bsb, pc-mall).
- **Sign-in is a single `Нэвтрэх` link** in the header on every shop; nomin adds a loyalty login (`Upoint`), nobody advertises Facebook/Google in the header.
- **Support is phone + chat**, not email: a number in the header or top bar (bsb three numbers, emart `76110101`, nomin `1800-2888`), Messenger icon on bsb, chat widgets on nomin/arina/pc-mall.

## Where they are weak

- **Price wall = cognitive overload (shoppy).** The `/products` page dumps ~40 brand facets with counts (`LC WAIKIKI 2,440`…), plus apparel facets on appliance categories (`Хүйс: Эмэгтэй 40,576 / Эрэгтэй 30,940`, `Гутлын размер` 35–44) — inference: filters are inherited, not per-category. Similar-products blocks repeat the label and print literal `undefined undefined undefined` — https://shoppy.mn/products/43488-761631809
- **Contradictory delivery promise (nomin).** Header chips promise `72 цаг Энгийн`, the Terms promise `48 цагийн дотор` — same shop, two answers — https://nomin.mn/tos vs https://nomin.mn/
- **Price invisible without JS (bsb).** Category grid: `Уншиж байна ....`; product page: `Loading...` where the price/instalment belongs (`~ / сар`). On a phone with a weak connection the shopper sees no price at all — https://bsb.mn/categories/washing_machine
- **No ratings, no reviews (emart).** Every card prints `0.0 (0)` / `5.0 (0)`, so the star row is noise; internal markers like `notdelivery` and `Only online sale` are shown as product labels (evidence: the card HTML), and all pages share the title `Emart-Online`.
- **Cash price de-emphasised (arina, pc-mall).** Arina prices end in `900₮` and every card adds `Зээл судлуулах` + a monthly figure, so the cash price reads second. PC Mall mixes English (`Check Order Status`) into a Mongolian UI and misspells `Плетка`.
- **Page weight**: I could not get PageSpeed (Google API answered `429` for bsb.mn), so no lab score; the only measurable signal is HTML size — shoppy's listing HTML carries tens of thousands of facet counts.

## What Homely should match, and where it can beat them (Inference)

1. **Match the three-part price.** Big cash price with `₮` after and a comma separator (`81,400 ₮` or `429,900₮` — pick one and keep it everywhere), old price struck, percentage badge, and the saving in words (`Хэмнэлт: 30,270 ₮`). It is the single most repeated pattern across all seven shops.
2. **Match the four delivery chips** (`Энгийн`, `Экспресс`, `Орон нутаг`, `Очиж авах`) in the header rather than buried in a policy page — nomin does this and it answers the buyer's first question. Beat them by making the promise *one* number and keeping the Terms identical to it (nomin's 72 h vs 48 h).
3. **Match QPay as the first payment row, Storepay/Pocket second**, shown as text rows on the product page (`0% Хүү · 0₮ Шимтгэл · Урьдчилгаагүй`). Do not copy BSB's six-loan wall on a product page: one QPay row, one BNPL row is enough for a price-led shop.
4. **Beat their price legibility.** Cut the facet wall (shoppy), never hide the price behind JS (bsb), and keep the cash price visually dominant over the monthly figure (arina). Homely's whole pitch is low price, so the price must be the loudest element, with `Хэмнэлт` and the old price doing the comparison work.
5. **Copy the vocabulary, not the clutter**: `Сагс`, `Сагсанд нэмэх`, `Худалдан авах`, `Нэвтрэх`, `Бүртгүүлэх`, `Хүргэлт`, `Хямдрал`, `Хэмнэлт`, `Бэлэн байна` / `Үлдэгдэл дууссан`. Reject `notdelivery`-style internal codes, literal `undefined`, and Korean/English leftovers.
6. **Beat their stock honesty.** Only shoppy states a count (`8 ширхэг бэлэн байна`); everyone else shows nothing. A clear `Бэлэн байна` / `Үлдэгдэл дууссан` state — instead of a disabled button — is cheap differentiation.
7. **Phone-first support**: a tappable number plus a chat button (nomin/arina/pc-mall already do this); email alone is below the market.

## Sources

- https://shoppy.mn/products/sf-6099-0d510474-6888-472b-addc-4d5f79ecef4e
- https://shoppy.mn/products/43488-761631809
- https://shoppy.mn/products
- https://shoppy.mn/terms
- https://nomin.mn/
- https://nomin.mn/p/1002199
- https://nomin.mn/p/1371360
- https://nomin.mn/tos
- https://nomin.mn/sign-in
- https://emartmall.mn
- https://emartmall.mn/info/41
- https://bsb.mn/
- https://bsb.mn/categories/washing_machine
- https://m.bsb.mn/products/by-code/BSB-FW-1408MWIH
- https://arina.mn/products/6/1
- https://arina.mn/cart
- https://pc-mall.mn
- https://hunnustore.shop
- https://skymall.mn
- https://ecart.mn
- https://qpay.mn

## Could not read

- https://emart.mn and https://www.emart.mn — transport error (site is emartmall.mn).
- https://emartmall.mn/info/2 (delivery terms) — returns page title only; JS-rendered.
- https://shoppy.mn/terms §6 delivery table — headings render, body does not.
- https://shoppy.mn/account/support and https://shoppy.mn/sign-in — empty response.
- https://shoppy.mn/ (homepage) and https://bsb.mn/ product grids — JS shells; used search-index copies instead.
- https://v2.pc-mall.mn/delivery — transport error.
- PageSpeed Insights (https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https%3A%2F%2Fbsb.mn%2F&strategy=mobile) — HTTP 429, no key. No lab performance score for any shop.
