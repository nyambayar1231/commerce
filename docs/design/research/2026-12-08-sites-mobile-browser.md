# Phone-first shops: second pass in the browser

Read 2026-12-08. Browser: the owner's Chrome, 390 × 844, iPhone UA. The UA mattered: without it Ozon
and Kaspi served their desktop DOM into a 390 px column (1200 and 1250 px `scrollWidth`), so Ozon's
numbers below are its phone layout. Kaspi has no phone layout even with it. Unmarked text is what the
DOM and `getComputedStyle` returned; conclusions are marked Inference.

## Ozon

`https://www.ozon.ru` geo-redirects here to **`mn.ozon.com`**, a Mongolian storefront: Mongolian UI,
₮ prices, Ulaanbaatar. Below is that site (search «чайник», a kettle).

- **Header:** back arrow, full-width search «Ozon дээр хайх», then a scrolling chip row (sort,
  «Унэ», «Брэнд», «Төрөл», «Баталгаажсан брэнд»).
- **Bottom bar** (sticky, 49 px): five items **with words** — «Гэр · Каталог · Дуртай · Сагс ·
  Нэвтрэх» (home, catalogue, wishlist, cart, sign in), 12 px labels.
- **Grid:** 2 columns, 194 px cards. Card, in order: photo (heart; «ВАУ ҮНЭ» badge, 10 px/700 white
  on a gradient) → «95 650.47 ₮» → old «125 656.14 ₮» (struck, grey) → «−23%» → «1,686 ед үлдсэн»
  (stock left, 12 px/600, pink #F1117E) → «Баталгаажсан брэнд» chip → brand + name «ARMA Цахилгаан
  данх» → «4.8» + «8,598 шүүмж» → a full-width button «Арван хоёрдугаар сарын 25» with a cart icon.
- Prices keep two decimals («110 191.74 ₮»). No instalment label on cards.
- **Product page sticky bar** (fixed 123 px, on the tab bar): blue **«Сагсанд хийх»** (add to cart)
  with the second line **«Бид 12-р сарын 25-нд хүргэх болно»** (we deliver 25 Dec). Above it in the
  flow: «Одоо худалдаж авах» (buy now) and an Ozon-Card line «Идэх нь илүү хямд / доод
  105 489.30 ₮». Delivery: «Улан-Батор, Монголия · Тверь мужийн Озоны агуулахаас», pickup and
  postamat «12-р сарын 25», «Дотор нь буцааж болно 15 өдөр» (return within 15 days).
- **Translation** is literal machine Mongolian («Идэх нь илүү хямд» for «Выгоднее»); dates are
  spelled out on cards, numeric on the product page.

## Wildberries

- **Header:** logo + promo «Лови лучшие цены · 9+ M · Открыть», purple category rail (Wibes, Отели,
  Авиабилеты…), white search «Найти на Wildberries». Below: H1 «Чайник», suggestion chips, sort row
  (grid icon, «По популярности», filter icon), «РАСПРОДАЖА» toggle, filter chips.
- **Bottom bar:** five **icon-only** items, 52 px, no visible labels (aria-labels only): Главная,
  Каталог, Корзина, Избранные, Личный кабинет.
- **Grid:** 2 columns, 175 px cards. Card: photo (heart; «ХОРОШАЯ ЦЕНА» / «РАСПРОДАЖА» chips) →
  «↓ 357 ₽ 527 ₽» (new + struck old) → «с WB Кошельком» → «AMI /» → name → «★ 4,9 · 413 оценок» →
  purple button «11 декабря» with a cart icon.
- **Prices differ by surface:** card 357 ₽ (with WB Wallet); product page 369 ₽, old 527 ₽.
- **Product page sticky bar** (93 px, above the 52 px nav): «357 ₽ 369 ₽ … 11 декабря ›», then
  **«Купить сейчас»** (buy now) and **«В корзину»** (add to cart).

## Kaspi

- `m.kaspi.kz` does not resolve (DNS NXDOMAIN). `kaspi.kz/shop/` is a **desktop page**: 1250 px at a
  390 px viewport, no bottom bar, no sticky buy bar.
- **Header:** «Магазин · Поиск товара», «Мой город: Алматы», two-row category strip.
- **Grid:** 3 columns of 240 px. Card: image with «0 • 0 • 12» (red) and «3% Б» (green) badges →
  blue name (2 lines) → «4.8 ★ (1125 отзывов)» → «Цена 4 999 ₸» → «В рассрочку 1 667 ₸ x3» (yellow).
- **Product page:** «Цена 4 999 ₸ / В рассрочку 1 667 ₸ x 3 мес», colour select, red CTA
  **«Открыть в приложении Kaspi.kz»**; the buy control is a blue **«Выбрать»** next to «Postomat, Пт,
  11 декабря · Доставка, завтра · Самовывоз, завтра».

## Cyrillic typography

| Site | Element | Font | Size / weight / line height | Clamp |
|---|---|---|---|---|
| Ozon | body | Ozon-Sans-VF | 14 / 400 / 18 | — |
| Ozon | card name | Ozon-Sans-VF | 14 / 400 / 20 | none set; all names fit one line (14–23 chars) |
| Ozon | card price | Ozon-Sans-VF | 16 / 700 / 20 | nowrap; gradient fill (`color: transparent`) |
| Ozon | old price | Ozon-Sans-VF | 12 / 600 / 16 | nowrap, line-through, #99A3AE |
| Wildberries | body | «Google Sans», «Segoe UI», Roboto… (WB Sans 400 also loaded) | 16 / 400 / normal | — |
| Wildberries | card name, brand | same stack | 13 / 400 / 17 | none; one line, `text-overflow: ellipsis` |
| Wildberries | card price | same stack | 17 / 400 / 20 | nowrap, #FA1F4B |
| Wildberries | old price | same stack | 13 / 400 / 17 | line-through, #808093 |
| Kaspi | body | Roboto, Helvetica, Arial | 14 / 400 / 16.8 | — |
| Kaspi | card name | Roboto | 14 / 400 / 16.8 | 2 lines, `overflow: hidden`, no ellipsis |
| Kaspi | price | Roboto | 17 / 500 / 20.4 | — |

## What changes in the earlier recommendations

*Inference.*

1. **The five-word bottom bar has a live A/B.** Ozon labels all five («Дуртай» is the wishlist the
   earlier report said was missing); Wildberries labels none. Keep recommendation #2 — five words fit
   at 12 px, even in Mongolian.
2. **Make the delivery date the add-to-cart button.** Ozon and WB both end the card with one cart
   button labelled with the date, and repeat that single promise inside the product-page buy button.
   Better than a separate delivery line, and it drops the second promise Ozon's audit criticised.
3. **Correct the 20–24 px price figure.** The real card price is 16–17 px, old price 12–13 px. 20 px
   still works for 30–50-year-old readers, but only if the old price grows with it (14 px).
4. **Do not copy Ozon's stock counter** («1,686 ед үлдсэн», pink, every card): marketplace scarcity,
   noise in a 20-item shop.
5. **Instalments stay Kaspi-only.** «Цена» + «В рассрочку … ×3» with «0 • 0 • 12» runs card →
   product page → buy control. Copy the two-line price block («Цена / QPay»); «0-0-12» only if real.
6. **Corrects:** Ozon does not use Onest — computed family is **Ozon-Sans-VF** (self-hosted variable
   font). If Onest was shortlisted "because Ozon uses it", that reason is gone; Ө/Ү coverage is
   still unchecked for either.
7. **"Phone-first" is not "small screen".** Ozon served its phone layout only after a phone UA;
   Kaspi never does and pushes the buyer to the app. Responsive server-rendered pages are the simpler
   guarantee — and avoid Ozon's machine-translated Mongolian, which reads wrong to locals.

## Sources

- https://mn.ozon.com/search/?text=чайник
- https://mn.ozon.com/product/gelios-electric-kettle-6097889862/
- https://www.wildberries.ru/catalog/0/search.aspx?search=чайник
- https://www.wildberries.ru/catalog/917923412/detail.aspx
- https://kaspi.kz/shop/c/kettles/
- https://kaspi.kz/shop/p/elektrochainik-zielber-he-504-chernyi-147163394/
- https://kaspi.kz/shop/c/home%20equipment/

## Could not read

- `https://market.yandex.ru/` and `/search?text=чайник` — Yandex SmartCaptcha («Press to continue»),
  with and without the phone UA. Not solved, by rule.
- `https://www.coupang.com/` — 403 «restricted access» on search; home redirects to
  `?failRedirectApp=true` (region block).
- `https://shopee.sg/` and `https://shopee.co.th/` — `/verify/traffic` login wall. No sign-in tried.
- `https://m.kaspi.kz/shop/` — DNS NXDOMAIN, so Kaspi has no mobile web.
