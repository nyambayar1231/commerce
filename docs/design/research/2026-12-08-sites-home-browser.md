# Home and kitchen shops: second pass in the browser

Researched 2026-12-08 for brief `.ai/briefs/r-sites-home-b.md`. Every value below is
`getComputedStyle` output from the owner's Chrome (viewport 1384 × 797 CSS px, DPR 2) on the pages
named, unless marked "Inference". Only what this pass adds to or corrects in
`docs/design/research/2026-12-08-sites-home.md`.

## Kmart Australia

Blocked in the real browser as well: `https://www.kmart.com.au/` answered HTTP 403 with the title
"Access Denied" (Akamai). No home, category or product value was read.

## Nitori

Sources: https://www.nitori-net.jp/ec/ · https://www.nitori-net.jp/ec/cat/KitchenGoodsTableware/1/
(The site auto-translated itself to English in Chrome; CSS values are unaffected, the Japanese
section names below come from the page's own HTML and the pre-translation render.)

**Visual language.** Text rgb(51,51,51) on white, body 16px / 25.6px (1.6). One font stack for
everything: `"Hiragino Sans","Hiragino Kaku Gothic ProN","Helvetica Neue",Helvetica,Arial,Meiryo,
"Yu Gothic",sans-serif`. H2 24px / 700. Digits are the exception: prices use **Helvetica Neue 700**
inside the Japanese text.

- Brand teal `#009e96` (rgb 0,158,150): logo tile, "ログイン" button fill, cart-count badge (pill,
  `border-radius:100px`, 11px / 500). Nothing else is teal.
- Sale colour `#d06a67` (rgb 208,106,103): only sale wording and sale prices.
- Link blue `#53a4ef` (rgb 83,164,239), 12px (delivery-address link).
- Radius: buttons `4px`, search field `8px`, product images `0px` (square).
- Buttons: 36px high, 12px / 700 label, radius 4px. Primary = teal fill, white label; secondary =
  white with `1px solid rgb(231,231,231)`.
- Search: 48px high, background `#ededed`, `1px solid #dbdbdb`, radius 8px, placeholder
  「何をお探しですか？」.

**Prices.** Sale: `期間限定価格 94,900 円` — the label (11px / 500, `#d06a67`) sits above the
amount, whose number is Helvetica Neue 700 16px in the same coral, the unit 円 11px / 500. Regular
price is `#333` at the same 16px, often a range: `299円～1,495円`. **There is no struck-out old
price** on the home page or the kitchen list; the reduction is stated in words (`期間限定価格`,
`値下げ商品`) plus colour.

**Home, top to bottom (rendered).** promo carousel (9 dots, neighbouring slides peek at the edges)
→ ピックアップ特集 → 期間限定価格商品 → カテゴリ → ニトリグループのブランド →
ニトリネットマーケットプレイス → あなたにおすすめの商品 → みんなの投稿 → スタッフコーディネート
(H3: SNSで話題＆売れ筋の注目アイテム！, TVで紹介されました) → 値下げ商品 → 新着商品 →
店舗を調べる → カテゴリ別ランキング (布団・寝具, 収納ケース・衣類整理用品, カーペット・ラグ・マット,
クッション・カバー) → 暮らしのヒント → コーディネートアイデア → サービス・トピックス → お知らせ →
ニトリ公式SNS → ニトリネットのサービス.

**Kitchen list** (`…/cat/KitchenGoodsTableware/1/`): H1 キッチン用品・調理器具; a ranking
carousel first (numbered badges 1–6), then the product grid with a left filter rail (category
checkboxes, colour swatches with counts such as `white (357)`, `Price reduction (200)`,
`Free shipping (63)`), star ratings with review counts, and square pack-shot photos on white. Some
cards carry baked-in promotional text inside the image. Product names are 12px / 16.8px.

**Signature details.** (a) Rank medallions (crown, 1–6) are the only decoration on ranking rows.
(b) A reduction is a word, never a strike. (c) Digits get their own typeface — Helvetica Neue 700 —
so a price never takes the tone of the Japanese sentence. (d) Spec-like names: 「1台10役」
(one appliance, ten functions), 「30～150℃対応」.

## Price styling (MUJI, Our Place)

**MUJI** — https://www.muji.us/collections/porcelain-tableware · https://www.muji.us/collections/sale

- Visible price: **Roboto 400, 19.25px, rgb(0,0,0)**; the card container `.marqo-product-price` is
  14px `#4d4d4d` but that sizes the surrounding meta, not the digit. Price sits **above** the name
  (name: Roboto 16px `#4d4d4d`).
- Sale card: old price first, Roboto 400 **19px `#000` with `line-through`**, then the current price
  Roboto 400 **19px `#000`**. Same size, same weight, same colour — only the strike separates them;
  there is no "was/now" label. The visible cue is a black `20% OFF` ribbon (white 14px) on the photo.
- Badge surfaces: `#6a2230` (rgb 106,34,48) for `NEW`, black for `20% OFF`; white uppercase text.

Corrects the earlier report ("Prices: not read"): MUJI does **not** grey or shrink the old price.

**Our Place** — https://fromourplace.com/collections/appliances

- Price: **Calibre 400, 16px, rgb(175,90,60) = `#af5a3c`**.
- Old price: **Calibre 400, 16px, rgb(96,96,94) = `#60605e`, `line-through`** (a nested
  `span.line-through`), with an asterisk after the amount (`$325*`). Same size and weight; only the
  colour and the strike change.
- `SALE | $50 OFF` badge: terracotta surface, white uppercase.

## Phone view

**Not measured.** `browse_emulate` rejected every viewport object — the tool answered
`Invalid arguments … viewport: Expected "reset" | object`, and the value reached it as a string, so
no 390 × 844 render exists for MUJI, IKEA, Flying Tiger, Our Place or Kmart. Both fallbacks failed:
`window.resizeTo(390,844)` was reset by the extension within 400 ms, and iframes 390px wide were
refused by all four sites (Chrome's "refused to connect" page).

What the DOM still shows at desktop, so the lead knows what is there, not how it renders: MUJI has a
mobile-only header search button (`.site-header-mobile-search-button`, `display:none` at desktop)
and a full-screen mobile nav whose first items are Wishlist and Login; Flying Tiger's menu drawer
opens with "View all New in" before the category list; Nitori's header is one icon row (help,
wishlist, cart) above a category/address row. These are markup facts — the first screen itself was
not seen.

## What changes in the earlier recommendations (Inference)

- **"One colour, one job" needs a correction for MUJI.** Its red is a family used as a *surface*,
  not just for links: `#7f0019` links, `#6a2230` NEW badge, a deep-red MUJI Rewards bar and
  clearance section heads. So the rule to borrow is "one accent family, used only for promotion",
  and links can safely stay ink — the accent belongs on sale labels and badges.
- **Two price patterns are now measured, and they disagree.** MUJI and Our Place both keep the old
  price at the *same size and weight* as the new one and rely on the strike; Nitori never strikes and
  writes the reduction in words at 11px. For MNT (no decimals) on a 360px phone, Nitori's label
  (`Хямдрал 12 900₮`) survives a long Cyrillic word and is read aloud by a screen reader; a bare
  strike does neither. Use Nitori's word + coral, keep Our Place's grey `#60605e` for the old
  amount — grey *and* struck, so colour is not the only cue.
- **MUJI's price-above-name order is the cheapest thing to copy**: the number comes first, the
  product name second, both Roboto at 19.25 / 16px. It states our argument in the first glance.
- **Nitori separates the numeral face from the text face.** Setting digits in a second family
  (theirs: Helvetica Neue 700) keeps prices crisp while the Cyrillic text keeps its own face; for us
  a lining/tabular numeral face for the price is worth adopting, but the weight has to be *one* step
  heavier than MUJI's 400, because Nitori's 700 is what makes 94,900円 read as money.
- **Our Place's terracotta `#af5a3c` on cream** already carries a live price at 16px without any
  badge, which fits the "warm home" direction better than a red; the earlier warning about its
  uppercase 14px buttons still stands for Cyrillic.
- Kmart contributes nothing this pass: the earlier report's "403 blocked" holds in a real browser.

## Sources

https://www.kmart.com.au/
https://www.nitori-net.jp/ec/
https://www.nitori-net.jp/ec/cat/KitchenGoodsTableware/1/
https://www.muji.us/collections/porcelain-tableware
https://www.muji.us/collections/sale
https://fromourplace.com/collections/appliances
https://www.ikea.com/us/en/
https://flyingtiger.com/

## Could not read

- https://www.kmart.com.au/ — HTTP 403 "Access Denied" (Akamai) in the owner's Chrome; nothing read.
- 390 × 844 phone view of MUJI, IKEA, Flying Tiger, Our Place and Kmart — `browse_emulate` rejects
  any `viewport` object ("Expected \"reset\" | object"); `window.resizeTo` and 390px iframes also
  failed, so question 3 is unanswered.
- https://flyingtiger.com/ — the home loads, but it was opened only to inspect the header; no phone
  or price values were taken (the phone view was blocked).
