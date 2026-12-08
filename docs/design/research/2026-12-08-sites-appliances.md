# Appliance shops to learn from

> First pass, with read-only page fetches. The browser pass, [2026-12-08-sites-appliances-browser.md](2026-12-08-sites-appliances-browser.md), corrects and adds to it: read that first.

2026-12-08 · research for M17.1 storefront redesign · scope: product cards, specs, price, delivery,
comparison. Menus, photos, sign-in and checkout are not covered.

## Shortlist

| Site | URL | Country | Why it fits a value-priced appliance shop | Baymard | Pages readable |
|---|---|---|---|---|---|
| NetOnNet | https://www.netonnet.se | Sweden | Value electronics ("Lagerpris"), category of **11** kettles — our size, not a 2,000-SKU catalogue; 3 specs per card | **Top 1%**, Electronics & Office | yes |
| Currys | https://www.currys.co.uk | UK | Budget-to-mid kettles from £34.99; spec bullets on every card; monthly instalment line; price promise | not in that benchmark list | yes |
| MediaMarkt | https://www.mediamarkt.de | Germany | Price-led (UVP strike-through −28%), 2,086 kettles, spec range filters (W, litres) | listed, no Top 1% badge | list yes, product page no |
| Best Buy | https://www.bestbuy.com | USA | Price+save on cards, one-line plain-English product summaries, "What customers like" | **Top 1%**, Electronics & Office | shop pages yes, product page no |
| Dyson | https://www.dyson.co.uk | UK | Not cheap — the model for *spec-first* copy and for delivery/returns/price-promise sitting under the buy button | not in that benchmark list | yes |

Baymard's Electronics & Office collection lists 17 sites; the Top 1% ones are B&H Photo, Best Buy,
Crutchfield, Dell, Netonnet, Office Depot (https://baymard.com/ux-benchmark/collections/electronics-and-office).
Argos and bol are in Baymard's Mass Merchant set but blocked automated reading (see last section).

## NetOnNet

Pages: home https://www.netonnet.se/ · list
https://www.netonnet.se/art/hem-fritid/koksmaskiner/vattenkokare · product
https://www.netonnet.se/art/hem-fritid/koksmaskiner/vattenkokare/electrolux-e7k1-6bp/1021019.9416/

**a. Product card.** Image, star rating with count ("Betyg (49)"), title plus a benefit subtitle
("Vattenkokare med smart varmhållning"), three bullets, `Pris att betala:899:-`, stock status split
into `Webblager` / `Lagershop` (clickable), and colour swatches as small images on the card (Ariete
kettle: Blå/Beige/Grön). Cards carry `Lägg i kundvagn` directly when in stock, otherwise
`Bevaka produkt` (watch). Badges are editorial: `Julklappstips`, `Veckans klipp`, `Nyhet`.

**b. Key specs.** List: exactly three bullets, capacity and watts first — "Volym: 1.7 L · 2400 W ·
Flera olika temperaturprogram". Product page: the same four bullets above the price, then a
`Teknisk specifikation` table in groups (Allmänt, Vattenkokare, Inställningar, Ström, Mått och vikt)
with width/depth/height in cm, EAN and MPN. No spec filtering in the category.

**c. Price and discount.** One number, `Pris att betala`. Where a product is reduced the card shows
`Tidigare lägsta pris: ~~2 490:-~~` (previous lowest price, as EU law requires). No instalments seen.

**d. Delivery and returns.** Directly under the price, two icon rows: `30 dagars öppet köp`
(30-day open purchase = return) and `Snabba leveranser`. Stock is expressed as where it physically
is (`Webblager` = web warehouse, or a named Lagershop).

**e. Feel.** The whole voice is stock-and-price: `Pris att betala`, `Lagerpris`, `Bevaka produkt`,
and an honesty link under the grid, `Så rangordnar vi produkterna här ovanför` ("how we rank these
products"). The category ends with a plain-language buying text on capacity, material, temperature
settings and descaling — written for a household, not for spec-heads.

## Currys

Pages: list https://www.currys.co.uk/appliances/small-kitchen-appliances/kettles · product
https://www.currys.co.uk/products/bosch-silicone-twk7s05gb-jug-kettle-graphite-10182816.html

**a. Product card.** Image, title with model code ("BOSCH Silicone TWK7S05GB Jug Kettle -
Graphite"), star rating + review count ("4.5/5 1,371 reviews"), five or six spec bullets, offer
line ("Get 10% off marked price… +1 more offers"), price with `Save£35.00` and `Was £79.99 (from
02/09/26 to 22/09/26)`, sticker badges (Epic Deal, Exclusive product), then
`Add to basket` / `Available for delivery` / `FREE store collection available` / `Compare` /
`Save for later`. Out of stock replaces the button with "Sorry, this item is currently out of stock".

**b. Key specs.** Both list and product page lead with the same short block: "Power: 3000 W ·
Capacity: 1.7 litres · 360-degree rotational base · Water level indicator · Anti-limescale filter ·
2 year guarantee". The product page then adds a `Good to know` paragraph in bold-lead bullets
("**Triple Safety feature** protects it from overheating", "the power cable can be **stored in the
base**") and the full `Specifications` table (dimensions in mm, weight, boil-dry protection…).

**c. Price and discount.** `£44.99 Save£35.00 Was £79.99 (from 02/09/26 to 22/09/26)` — the was-price
is *dated*, which is honest and cheap to do. Items over £99 add `From £4.45 per month for 36
months*`, and the list filter "By credit plan" offers `Pay monthly, up to 36 months`,
`Buy now, pay within 6 months`.

**d. Delivery and returns.** In the buy column: `Get it tomorrow · Next day delivery from £5.99
(order by 9pm) · FREE standard delivery on orders over £40, or from £3.99 (3-5 days)`, `FREE store
collection`. Price promise sits at the very top of the page: "Found it cheaper? We'll match it."
Returns: 30 days, opened for inspection allowed, in the `Delivery & returns` block.

**e. Feel.** Deals-with-personality tone ("Currys sells what now?!", "Take it home today with free
order & collect in as little as an hour!"), and a recurring *recommendation* module on the product
page ("Add Toasters now and Save", "What you'll need to make it even better") that treats a kettle
as part of a kitchen, not an isolated SKU.

## MediaMarkt

Pages: list https://www.mediamarkt.de/de/category/wasserkocher-65.html · a filtered list
https://www.mediamarkt.de/de/category/wasserkocher-mit-temperaturanzeige-5812.html · buying guide
https://www.mediamarkt.de/de/content/heim-garten/kueche/wasserkocher-in-tests

**a. Product card.** Label/value spec rows rather than bullets: `Antikalk-Filter: Ja`, `Farbe (laut
Hersteller): Schwarz`, `Fassungsvermögen: 1.7 l`, `Füllstandsanzeige: Ja`, `Gehäusematerial:
Kunststoff`. Then `Lieferung nach Hause 09.12.2026 - 10.12.2026`, `Abholung – Bitte wähle einen Markt
aus`, sometimes `Zusätzlich neue und refurbished Angebote ab 20,70 €`, a `Unsere Eigenmarke` (own
brand) flag, `-23% UVP 84,99€ 64,99€`, and `121 Basierend auf 121 Bewertungen`. Actions:
`Vergleichen`, `In den Warenkorb`.

**b. Key specs.** The list shows 3–6 of them per card, chosen per category; the filters go further
than any other site read here: `Leistung (Watt)` from/to, `Fassungsvermögen (Wassertank)` from/to,
`Kabellänge (m)`, plus colours and availability. So an apartment buyer filters "1.5–1.7 l" and
"2000 W +" and never opens a product.

**c. Price and discount.** `UVP` strike-through with a percentage, then the price, in the same
typographic weight as the title; financing is stated in legal terms on the page (0% for 10 months
from €100, then 10.90%) — heavy, and not something to copy for a small shop.

**d. Delivery and returns.** On the card: delivery *date range* to the home and "pickup, choose a
store". The product page body did not render for me (see "Could not read"); the 30-day voluntary
returns wording is in the page footnotes.

**e. Feel.** It feels like a catalogue with a warehouse behind it: delivery dates instead of
promises, own-brand badges, and a "Wasserkocher in Tests" guide that names a "Preis-Leistungs-Tipp"
(value pick) and lists advantages/disadvantages taken from customer reviews ("schneller
Kochvorgang", "Kalkablagerungen auf Glas schnell sichtbar").

## Best Buy

Pages: https://www.bestbuy.com/site/shop/best-selling-air-purifiers ·
https://www.bestbuy.com/site/shop/levoit-air-purifier

**a. Product card.** Image, long title that carries the key spec ("Air Purifiers for Home Large
Room Covers up to 1800Ft², VisionAir 20dB Sleep Mode"), a plain-English `About this product`
sentence ("A white HEPA air purifier with silent 20dB mode removes 99.97% of dust…"), and on the
featured card a `What customers like` bullet list (review-mined: "Quiet operation with multiple
modes and speeds"). Rating count in parentheses, `$129.99`, `SAVE $30.00`, `Your price for this
item is $129.99`, `Shop Now`, and a `Top Rated` badge on some.

**b. Key specs.** Specs are pushed *into the title and the one-liner* (sq ft, dB, filter type) rather
than into bullets; deeper figures (CADR, air changes/hour) are explained in the page's
`What to look for in an air purifier` block (room size & CADR, filtration & maintenance, noise
level, controls & energy) and in long prose sections and FAQs.

**c. Price and discount.** `$129.99 SAVE $30.00 Your price for this item is $129.99` — price after
the save, spelled out. No instalment line on the cards read.

**d. Delivery and returns.** Not on the cards; the site-level promises are `Price Match Guarantee`,
free shipping/returns pages in the footer. Product page timed out for me, so I can't quote the buy box.

**e. Feel.** Editorial retail: every grid page opens with a *guide* ("Compare best-selling air
purifiers to find an option that fits your room size…"), then FAQs, then "Related Pages"
(*How to Choose the Best Air Purifier for Your Home*, *Top Rated Hepa Air Purifiers*). The catalogue
doubles as a magazine.

## Dyson

Pages: list https://www.dyson.co.uk/vacuum-cleaners/cordless · product
https://www.dyson.co.uk/vacuum-cleaners/cordless/v12/detect-absolute-yellow-nickel

**a. Product card.** Model name, one bold claim ("**The most powerful anti-tangle cordless
vacuum**"), 5–7 bullets each led by a number ("**Dyson motor, 315 Air Watts**", "**70min** run
time"), rating ("3.9 stars out of 5"), `9 attachments`, `£719.00 / Was £899.00 You save: £180.00`,
`Add to basket`, a `Compare` checkbox, and `Only at Dyson` / `NEW` / `Out of stock` states.

**b. Key specs.** Filter facet names are consumer questions, not jargon: `Best for` (Allergy
sufferers, Hard floors, Pet owners, Whole-home cleans), `Battery run time` (41–50 min…),
`Bin volume`, `Weight` (0–2 kg…). Product page: 8 spec cards, then `Specifications` (60 min run
time, 0.35 L bin, 2.37 kg, 1,300 × 360 × 250 mm) and `In the box` as a labelled list of parts.

**c. Price and discount.** `£369.99`, `Was £549.99`, `Save £180.00`, `In stock`, and a variant
selector that shows each option's price and saving (£359.99 / Was £599.99). Instalments:
"Pay in 3 interest-free instalments with Klarna — minimum order £199".

**d. Delivery and returns.** A four-icon strip immediately below the buy area: `Free delivery —
Order by 6pm, including weekends`, `Spread the cost`, `Extended Christmas returns — Buy now, return
by 31 January 2027`, `Best price guarantee — On all Dyson machines`; the footer block adds
"Within 1-2 days on orders placed before 6pm" and the 2/5-year guarantee.

**e. Feel.** Every adjective is footnoted (¹²³⁴⁵), which makes claims feel sourced rather than
marketing; and the page answers buyer objections as FAQs ("Which Dyson vacuum is the best for
elderly?", "Is the Dyson V12 Detect Slim vacuum effective at removing pet hair?").

## Choosing and comparing

- **Compare tool:** Currys (`Compare` on every card, plus `Compare` in a saved tray), Best Buy
  (`Compare` on cards), Dyson (`Compare (0/2)` — capped at two), MediaMarkt (`Vergleichen` per card).
  NetOnNet has none, and with 11 kettles it does not need one.
- **Spec table / filters by key spec:** MediaMarkt is the strongest (min–max watts and litres);
  Currys filters by *need* rather than number ("Quiet kettles (22)", "Variable temperature (44)",
  "Those on a budget"); Dyson filters by `Best for` and weight bands; NetOnNet filters only by brand,
  price, rating and physical stock location.
- **"Which one is right for me":** Dyson's `help-me-choose` tool; Best Buy's four-question guide +
  long prose; MediaMarkt's test page with one named value pick and pros/cons per model; NetOnNet's
  category text; Currys' "Best for" filter.

**Light enough for 1–10 products per category (Inference):** a compare tool is overkill — with five
kettles the whole list already fits on one screen. What earns its place at that size is
(a) three spec bullets on the card, (b) a min–max filter only for categories where the number
really decides the purchase (capacity in L, power in W), (c) a two-slot "compare" at most, and
(d) one short "how to choose" paragraph plus one *value pick* per category, which is exactly what
MediaMarkt's guide and NetOnNet's category text do with far less machinery than Best Buy or Dyson.

## What to borrow for Homely

1. **Spec bullets, three of them, in the same words on the card and the page** — capacity, watts,
   then the benefit (NetOnNet list + product page; Currys does the identical block). Apartments
   decide on litres and watts; keep it identical everywhere so nothing has to be re-read.
2. **Delivery and returns under the price, as two short icon lines** — NetOnNet's `30 dagars öppet
   köp` / `Snabba leveranser` and Dyson's four-icon strip. Homely has one delivery promise; state it
   where the price is, not in a footer page.
3. **A dated "was" price next to a single "price to pay"** — Currys' `Was £79.99 (from 02/09/26 to
   22/09/26)` and NetOnNet's `Tidigare lägsta pris`. Honest, low-effort, and it makes "cheaper than
   shoppy.mn" visible without shouting.
4. **A one-sentence plain-Mongolian product summary above the fold** — Best Buy's `About this
   product` ("A white HEPA air purifier with silent 20dB mode…"). It gives the non-researcher
   customer a reason to stop scrolling before any spec table.
5. **Per-category "how to choose" text and one named value pick** — MediaMarkt's `Wasserkocher in
   Tests` (Preis-Leistungs-Tipp + advantages/disadvantages from reviews) and NetOnNet's closing
   category prose. One paragraph and one badge per category; no compare engine required.

## Sources

- https://baymard.com/ux-benchmark
- https://baymard.com/ux-benchmark/collections/electronics-and-office
- https://www.netonnet.se/
- https://www.netonnet.se/art/hem-fritid/koksmaskiner/vattenkokare
- https://www.netonnet.se/art/hem-fritid/koksmaskiner/vattenkokare/electrolux-e7k1-6bp/1021019.9416/
- https://www.currys.co.uk/appliances/small-kitchen-appliances/kettles
- https://www.currys.co.uk/products/bosch-silicone-twk7s05gb-jug-kettle-graphite-10182816.html
- https://www.mediamarkt.de/de/category/wasserkocher-65.html
- https://www.mediamarkt.de/de/category/wasserkocher-mit-temperaturanzeige-5812.html
- https://www.mediamarkt.de/de/content/heim-garten/kueche/wasserkocher-in-tests
- https://www.bestbuy.com/site/shop/best-selling-air-purifiers
- https://www.bestbuy.com/site/shop/levoit-air-purifier
- https://www.dyson.co.uk/vacuum-cleaners/cordless
- https://www.dyson.co.uk/vacuum-cleaners/cordless/v12/detect-absolute-yellow-nickel

## Could not read

- https://www.ao.com/kettles/ — 403 (Cloudflare "Performing security verification").
- https://www.argos.co.uk/…/kettles/c:29331/ — 403 Akamai "Access Denied", direct and via proxy.
- https://www.bol.com/nl/nl/s/?searchtext=waterkoker — 403 "Your access to bol has been blocked".
- https://www.coolblue.nl/waterkokers — 403 CloudFront; the /en/ path returned 404.
- https://www.thegoodguys.com.au/vacuum-cleaners — 403. https://www.jbhifi.com.au/collections/vacuum-cleaners — 404 on that path. https://www.mi.com/global/product/… — 403.
- https://www.mediamarkt.de/de/product/_koenic-kwk-2220-2606513.html — only the legal footer
  renders for automated reading (products are client-side); used the category pages instead.
- https://www.bestbuy.com/product/honeywell-powerplus-hepa-air-purifier-black/JC24TRQ353 — timed
  out; other product URLs returned 422 through the text proxy. Direct bestbuy.com URLs show a
  "Choose a country" splash, so Best Buy is evidenced from its `/site/shop/` pages only.
- Home pages of Currys, MediaMarkt, Best Buy and Dyson were not read; their findings come from the
  category, guide and product pages listed above. Where a page was read through a text-rendering
  proxy rather than the raw HTML, the URL is unchanged and the wording above is quoted from it.
