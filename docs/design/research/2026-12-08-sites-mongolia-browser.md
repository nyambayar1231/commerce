# Mongolian shops: second pass in the browser

Read in the owner's Chrome (1440×900, and 390×844 for phones), 2026-12-08. Only what this pass adds
or corrects; the first pass is `docs/design/research/2026-12-08-sites-mongolia.md`.

Now readable: shoppy's home and /terms §6, BSB's category and product prices, PC Mall's delivery
(at a new URL). Still not: emart's /info/2, and now we know why (it is images).

## Delivery and payment terms

**Shoppy — /terms §6.** The body only loads when the accordion heading is clicked; that is why the
first pass saw a table of contents. Exact: `Улаанбаатар хот доторх бүс 6600, бүсээс гадуурх 9600
төгрөгийн (НӨАТ орсон) төлбөртэйгээр тус тус хүргэнэ`; bulky goods take the fee printed on the
product; `Хүргэлтийн эко уутны төлбөр 380 төгрөг хүргэлтийн төлбөр дээр нэмж бодогдоно`. Zones:
four inside UB, a named khoroo list outside, countryside by post. **No free threshold**: one flat
fee, in or out.

**Shoppy — /FAQ.** No delivery question exists, and the payment answer is broken: `4. Захиалгын
төлбөрөө хэрхэн төлөх вэ?` holds the privacy-policy text instead of an answer (§4 is used twice).
The facts are in §§2–3: 100 % prepayment by transfer (`Захиалгын нийт үнийн дүнг 100 хувь урьдчилан
төлснөөр таны захиалга баталгааждаг`), within 48 hours or cancelled, `R`-prefixed order number in
the transfer text; help line printed `7778985`.

**Emart — /info/2.** Three JPEGs (960 px wide, 3165 / 926 / 710 px tall, empty `alt`), no text
layer. See "Could not read".

**BSB.** `/categories/washing_machine` redirects to `?has_stock=true`, lists `/68 бүтээгдэхүүн`,
and prices render normally: `-29%`, name, struck original, red sale price — Vestel 9 кг
`1,349,900 ₮` → `959,900 ₮`; Toshiba 8кг `2,099,900 ₮` → `1,499,900 ₮`; BSB 8кг FW-1408MWIH
`1,249,900 ₮` → `949,900 ₮`. Its product page adds `-24%`, `(0 үнэлгээ)`, `-300,000 ₮` saved,
`~40,952 ₮ / сар`, `36 сар, 2.6% хүүтэй лизинг`. Delivery, exact: `Захиалга баталгаажсанаас хойш
бэлэн бараа 24-72 цагийн хооронд хүргэнэ` — the header's `ХҮРГЭЛТ ҮНЭГҮЙ` is a fee claim only;
the timing sits on the product, not in a policy page.

**PC Mall.** `v2.pc-mall.mn/delivery` is dead (404, `Not found. Go to App`). The live
`pc-mall.mn/delivery` is the clearest of the seven: `500,000₮-с дээш худалдан авалтад хот доторх
хүргэлт үнэгүй`; `10,000₮` below 500,000₮; `+3,000₮ / км` past the zone line; `50,000₮` to deliver
again; `100,000₮` for within-24-hours. Countryside: Налайх, Гордок, Тэрэлж, Зуунмод on Saturdays;
rail luggage Thursday and Saturday, up to 100 kg.

## Phone view (390 × 844)

**shoppy.mn** — a promo image (`shoppy баяр нэмнэ`) and three icon buttons (search, notification,
cart), no search field; a sticky row of 15 category chips (Нүүр … Хандив); a 366×172 carousel; a
row of 177×177 tiles; then `ЦАХИМ ТАСАЛБАР` tickets. An app banner (`Одоо биш` / `Апп нээх`)
floats above the bar. Bottom bar: Нүүр, Ангилал, Шинэ, Брэндүүд, Хадгалсан, Профайл (no cart).
Card: image with countdown chip `Хямдрал дуусахад 23 өдөр` and `-50%`; title; one category word
(`Хүзүүний зүүлт`); `343,000 ₮` over struck `686,000 ₮`. Ticket cards instead: date chip
(`12/01`), title, `Цахим тасалбар`, price, `Хаагдах хугацаа 7 өдөр`.

**nomin.mn** — the four delivery chips are the sticky first line: `72 цаг ЭНГИЙН` · `4 цаг
ЭКСПРЕСС` · `ОРОН НУТАГ` · `ОЧИЖ АВАХ`, plus `Хаяг оруулах`; banner; `Ангиллаар худалдан авах`;
`ШИНЭ ЖИЛИЙН БЭЛЭГ` cards. Bottom bar: Эхлэл, Лояалти, Ангилал, Хэрэглэгч, Сагс. Card: image
with `Imported by Nomin`, `-17%`, title, `99,970 ₮`, struck `119,990₮`, countdown `26 өдөр 1 цаг
17 минут`. Both spacings in one card: space before ₮ on the current price, none on the old.

**emartmall.mn** — logo plus a real search field (`Бүгдээс хайх`); a chip row (💛 Эвент 💛, NO
BRAND, ₩ WOWBRAND … ДАРХАНЫ ХҮРГЭЛТ); one 390×125 banner; then the rest of the first screen is
empty — the first content (`АНГИЛЛЫН ЖАГСААЛТ`) starts below the fold. Bottom bar: Нүүр, Ангилал,
Сагс, Нэвтрэх. Card: image, `21 %` badge (the % wraps), title, spec line (`43*50.5см хэмжээтэй`),
struck old price, current price, rating `0.0 (0)`.

**bsb.mn** — top strip `🚚 ХҮРГЭЛТ ҮНЭГҮЙ` with 7510-8585 / 8020-8585 / 8515-8585; logo row with
`0` counters; banner; quick links (Электрон бараа, Компьютер, Гар утас, Гэрийн мебель, Оффис
мебель); `LG ИЛҮҮ ШИНЭЛЭГ`. No search field on the first screen. Bottom bar: Ангилал, Нүүр,
Хайлт, Нэвтрэх (no cart). Card: image, `-22%`, name, struck original, red sale price
(`2,499,900 ₮` → `1,949,900 ₮`).

**arina.mn** — email and two phones; `Барааны ангилал`; banner; `Ангилал`; a `Бэлэгтэй` block; red
saving chips (`-2,200,000₮`, `-2,400,000₮`…); an `Апп суулгах` install bar; `ГАР УТАС`. Bottom
bar: Нүүр, Ангилал, Онлайн зээл, Сагс, Хэрэглэгч. Card: image with a `-X₮` saving chip, title,
SKU (`#HP 15-fc0418AU`), `Сарын төлөлт: 308,218₮`, cash `3,299,900₮`, `Зээл судлуулах`.

## Fonts (computed, 1440)

| Shop | Body text | Price | Ө Ү |
|---|---|---|---|
| shoppy | Commissioner, 14px/400, #242424 | 14px/600, same family | own face |
| nomin | GIP, 16px/400, #0A0A0A | product 26px/700 (`69’970₮`); card 14px/600 | own face (GIP) |
| emart | Roboto, 14px/400, rgba(0,0,0,.65) | 14.72px/500, #111 | own face |
| bsb | Inter, 14px/400, #212529 | new 18px/700 red rgb(244,67,54); old 14px/400 struck | own face |
| arina | "Roboto Condensed", 16px/400, #757F95 | cash 14px/700 red rgb(244,0,9); monthly 12px/600 green | own face |

Ө/Ү test: the glyph advance in the shop's family against a non-existent family (11.555 px fallback
at 16 px) — all five differ, and `document.fonts.load()` returned a matching face for `ӨҮ`. So no
fallback face for those two letters; coverage comes from Google's `cyrillic-ext` file
(U+0460–052F), the only range holding Ө and Ү. Only nomin's GIP is a Mongolian-designed face.
Emart's price measured 14.72 px at 390 and at 1440 — Inference: sized in vw, so it never grows.

Corrects: nomin's apostrophe format (`69’680₮`) is the **product page**; cards print `99,970 ₮`
(comma + space) and `119,990₮` (no space).

## What changes in the earlier recommendations (Inference)

1. Keep nomin's four delivery chips, but BSB is bolder: `ХҮРГЭЛТ ҮНЭГҮЙ` and three phone numbers as
   the first line of every page, before navigation. Say fee **and** timing there: shoppy (6,600₮ /
   9,600₮ + 380₮ bag) and BSB ("free", 24–72 h) are the honest ends, and neither tells both.
2. PC Mall's fee block is the model — every number on one page. Copy the ladder, keep one
   threshold, repeat it in the cart.
3. Never hide policy text in images (emart) or behind an accordion a crawler cannot open (shoppy).
4. Bottom bar is 4–6 items; nomin and arina put `Сагс` there, shoppy and bsb do not — put it there
   with a count badge.
5. Card order is stable: image → % badge → title → (spec) → struck old → loud current → (rating or
   monthly); the countdowns (shoppy chip, nomin line) are the only urgency devices seen.
6. Use a Cyrillic-complete face for prices rather than a Latin-first family that happens to carry
   `cyrillic-ext` — the Mongolian letters are the test.

## Sources

- https://shoppy.mn/
- https://shoppy.mn/terms
- https://shoppy.mn/FAQ
- https://nomin.mn/
- https://nomin.mn/p/1002199
- https://emartmall.mn/
- https://emartmall.mn/info/2
- https://emartmall.mn/info/41
- https://bsb.mn/
- https://bsb.mn/categories/washing_machine
- https://bsb.mn/products/by-code/BSB-FW-1408MWIH
- https://pc-mall.mn/
- https://pc-mall.mn/delivery
- https://v2.pc-mall.mn/delivery
- https://arina.mn/

## Could not read

- https://emartmall.mn/info/2 — text is three JPEGs (no alt, no text layer); nothing to quote.
- https://v2.pc-mall.mn/delivery — HTTP 404; the live page is https://pc-mall.mn/delivery.
- https://shoppy.mn/FAQ §4 — the payment answer is missing (privacy text under the heading); the
  page has no delivery question.
