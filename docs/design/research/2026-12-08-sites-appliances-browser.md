# Appliance shops: second pass in the browser

2026-12-08 · research for M17.1 storefront redesign · second pass, browser only: what the real
pages add or correct versus `docs/design/research/2026-12-08-sites-appliances.md`. Read in the owner's Chrome
(desktop 1440×900) unless stated.

## Coolblue

List https://www.coolblue.nl/waterkokers · product
https://www.coolblue.nl/product/965243/pierre-waterkoker-pwk5000-glas.html

**Card.** `aanbieding` badge; "Pierre Waterkoker PWK5000 Glas"; "Beoordeling is 8,6 van de 10,
gebaseerd op 10 reviews."; exactly three specs joined by a bar — "1,7 l liter|120 seconden
Kooktijd tot afslaan|Glas"; struck "Adviesprijs 44,99" over "28,99"; green "Op voorraad"; "Nog
sneller op te halen in 24 Coolblue-winkels"; "Vergelijken"; a second-hand teaser "Voordelige
Tweedekans … van 27,-". 47 kettles, sorted `Relevantie / Best beoordeeld / Prijs laag - hoog`.

**Coolblue's Keuze** is not a badge. It is one bold 13 px line *inside* the spec row that gives the
reason: "Onze keuze voor een glazen waterkoker" (WMF KITCHENmini), "Onze keuze voor een waterkoker
met instelbare temperatuur" (Pierre PWK7000). Only 2 of 47 carry it, and the filter reads
`Coolblue's Keuze — Ja(2)`.

**Product page.** H1 28 px / weight 500. Price is 20 px bold — *smaller* than the name; the grey
13 px "Adviesprijs 44,99" sits above it and underneath: "Aanbevolen prijs door Pierre" (advised
price attributed to the brand). The loudest element is the green button (rgb(0,138,0), 48 px tall,
4 px radius, first 411 px of the buy column) "In mijn winkelwagen", then "Ophalen in de winkel",
then four icon rows: "Gratis bezorgd wanneer het jou uitkomt", "Minimaal 3 jaar garantie op je
product", "Gratis ruilen binnen 30 dagen", "Klantbeoordeling 9,2/10".

**Correction to the expectation of next-day promises.** The category `<title>` says "Waterkoker
kopen? | Coolblue - Voor 23.59u, morgen in huis", but the word "morgen" appears *nowhere* in either
page body, and no card or buy box shows a date. What the page states is "Gratis bezorgd wanneer het
jou uitkomt".

**Feel.** "Plus- en minpunten — Volgens onze waterkokerspecialist": four sentences with reasons
("Veel water in één keer: dankzij de inhoud van 1,7 liter…", "Hete buitenkant: …"), and the
comparison table with the current product already in it ("Vergelijkbare en betere producten").

## AO

List https://ao.com/l/kettles/1/55-106-78/ · product
https://ao.com/product/klf03bluk-smeg-50s-retro-kettle-black-51084-78.aspx

**Card.** Name with model ("Smeg 50's Retro KLF03BLUK Kettle - Black"), "4.7 / 5(3093 Reviews)",
then five spec bullets, verbatim: "1.7 litre – make up to 7 cups of tea or coffee", "3000 Watt
power output", "Water level indicator shows when you need to refill", "360 degree connection for left
or right handed use", "Limescale filter improves the quality of your drinks". Then **two price
blocks**: "AO member price £132 £7 Extra Saving / Free delivery" and "Non-member price £139 Save £20
RRP £159 / Free Delivery", each followed by the same disclaimer ("Estimated charge. Actual delivery
costs may vary by date, time slot selection…"). Then "AO Finance available", "Home delivery
from 9th December **", "Pickup from over 7000 stores nationwide", "We price match – learn more",
"Choose your own day", "Add to basket / More info / Compare".

**Product page.** The same two prices above the CTA; "AO Finance — Flexible payments available";
"Save £100s with AO Membership — £39.99 /py — Free & unlimited Delivery, Member discounts & deals,
100-day returns"; "Bought 12 times recently", "Added to basket 13 times in the past 24 hours"; colour
swatches each showing its own price (£139 £169 £139 £159 £189, "View all 10"). Directly under the
CTA: **"Delivery — From tomorrow, Wed 9th December △"**. Returns are not stated near the button —
the only line is "100-day returns" inside the membership box.

**Feel.** Membership is the price story (two prices on every card), returns are sold as a member
perk ("100-day returns"), and the recency counters are cheap, honest social proof.

## Argos

List https://www.argos.co.uk/browse/appliances/kettles/c:29560/ · product
https://www.argos.co.uk/product/9846485

**Card.** Title, "Rating 4.6 out of 5, from 6432 reviews", price, "Available credit options", "Free
collection or delivery from £4.95", "Add to trolley / Add to wishlist / Compare" — **no specs at
all**, on any card, across 340 products. Above the grid: "Add postcode to see what's available";
header: "Same day collection available".

**Product page.** "Breville Riviera Metal Kettle - Black 984/6485" (a catalogue number next to the
name), £59.99, "Available credit options", "Collect 59 Nectar points", then — where delivery would
be — "Check stock to see your delivery and collection options:" with a number pad. Nothing about
delivery or returns is stated before a postcode. "Add to trolley", "Protect your purchase with
Argos Care from +£17.49", "Summarise this product" (AI), a story paragraph, then flat spec lines
("1.7 litre capacity", "3000W", "EAN: 5060853631870"). Returns: "If you want us to collect an
unwanted small item after delivery, it costs £3.95 or you can return it to any store for free."

**Feel.** Postcode-and-store first, plus "Ask Trevor" in the header: the shop behaves like a
7,000-branch network, not a warehouse.

## Buy boxes (MediaMarkt, Best Buy)

**Best Buy** https://www.bestbuy.com/product/honeywell-powerplus-hepa-air-purifier-black/JC24TRQ353
(inside the earlier list https://www.bestbuy.com/site/shop/best-selling-air-purifiers). Visible buy
box, top to bottom: "Model: HPA3100B SKU: 10758131", "Rating 4.7 out of 5 stars with 120 reviews",
"$129.99", "Save $30", "The comparable value is Comp. Value: $159.99", "or 4 payments starting at
$32.50 with" a Zip logo, two radio buttons "Pickup | Shipping", "Add to Cart", a link "Return &
Exchange Policy", "Set deal alert". No delivery date and no postcode prompt anywhere in the text
until a ZIP is entered; returns are one click away, not a sentence.

**MediaMarkt** — still blocked (Cloudflare "Just a moment…"); see "Could not read".

## Phone view

The viewport-emulation call was rejected by the tooling (every `390 × 844` request failed with an
argument error), so only indirect evidence was possible.

- **Coolblue** (390-wide third-party render of the product page): the first screen is the mobile
  header (hamburger, search, logo, "Particulier"), the strip "Gratis bezorgd wanneer het jou
  uitkomt", breadcrumb, H1, "8,6/10 (10 reviews)", the `aanbieding` badge and the photo; the price
  and the green button sit below the fold, and no sticky bar is visible. In the page's CSS no
  `position:fixed` element exists inside any `max-width` media query; the buy column is
  `position:sticky` only as a desktop column, and the header goes sticky at `min-width: 768px`.
- **Currys** (desktop, scrolled): a sticky bar exists — `.pdp-sticky-header-wrapper` starts
  `display:none`, becomes `position:fixed`, 80 px tall, full width on scroll, and contains "BOSCH
  Silicone TWK7S05GB Jug Kettle - Graphite" + "Add to basket". Its stylesheet tunes it at
  `max-width: 767.98px` (padding 16 px 12 px), so it is the phone bar too.
- **Dyson** (desktop): `.sticky-nav` is `position:sticky; top:179px` but collapses to 0 px height;
  a fixed variant `.sticky-nav__fixed-content` does hold "Dyson V12 Detect Slim cordless vacuum
  Absolute £369.99 Add to basket" but is `display:none !important` (`.hidden-xs-up`). I could not
  confirm whether it appears on a phone.

## What changes in the earlier recommendations (Inference)

1. **Replace "value pick badge" with Coolblue's one-line reason.** A bold line inside the spec row
   ("Манай сонголт: 1,7 л, шилэн биетэй") plus a `Манай сонголт — Тийм(2)` filter costs nothing and
   explains itself; a sticker does not (Coolblue list + product page).
2. **Print a date, not an adjective.** AO's "From tomorrow, Wed 9th December" sits directly under
   the button; Coolblue prints no date at all and Argos refuses one without a postcode. Homely has
   one warehouse, so the card and the buy box can say "Маргааш, 12-р сарын 9".
3. **Keep the price small and the button loud.** Coolblue's price (20 px) is smaller than the H1
   (28 px); the green 48 px button is what the eye lands on. Homely's price is its main argument, so
   go one step above Coolblue — 24–28 px — but never let the button lose.
4. **Five spec bullets on every card, in the same words on the page** (AO), and three in the
   Coolblue style when the category is small. Argos' spec-free cards are the counter-example, from a
   shop with 340 kettles.
5. **A sticky phone bar with name + price + one button** (Currys), because Coolblue's first phone
   screen shows photo, name, rating and badge but no button and no price.
6. **Recency counters beat stars for a new shop**: "Bought 12 times recently", "Added to basket 13
   times in the past 24 hours" (AO) — real numbers only.

## Sources

- https://www.coolblue.nl/waterkokers
- https://www.coolblue.nl/product/965243/pierre-waterkoker-pwk5000-glas.html
- https://image.thum.io/get/width/780/viewportWidth/390/crop/1700/noanimate/https://www.coolblue.nl/product/965243/pierre-waterkoker-pwk5000-glas.html
- https://ao.com/l/kettles/1/55-106-78/
- https://ao.com/product/klf03bluk-smeg-50s-retro-kettle-black-51084-78.aspx
- https://www.argos.co.uk/browse/appliances/kettles/c:29560/
- https://www.argos.co.uk/product/9846485
- https://www.bestbuy.com/site/shop/best-selling-air-purifiers
- https://www.bestbuy.com/product/honeywell-powerplus-hepa-air-purifier-black/JC24TRQ353
- https://www.currys.co.uk/products/bosch-silicone-twk7s05gb-jug-kettle-graphite-10182816.html
- https://www.dyson.co.uk/vacuum-cleaners/cordless/v12/detect-absolute-yellow-nickel

## Could not read

- https://www.mediamarkt.de/de/category/wasserkocher-65.html — Cloudflare "Just a moment…", still
  there after 15 s; not retried.
- Phone renders of Currys and Dyson: thum.io and s.wordpress.com/mshots both returned the
  Cloudflare/Sucuri "Sorry, you have been blocked" page for those two domains; microlink.io answered
  429. Only Coolblue rendered.
- 390 × 844 emulation: `browse_emulate` rejected every viewport argument (stringified by the tool
  transport), so no true phone viewport was available; a handoff asking the owner to narrow the
  window timed out.
