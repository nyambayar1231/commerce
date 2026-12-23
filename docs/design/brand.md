# Homely: brand

Started 2026-11-27 (PLAN M17.0). Sections marked *open* are decided with the owner in M17.1.

## Name

*Open* (M17.0). The owner's first choice, **Homely**, is out: `homely.mn` was registered by another
company on 2026-11-19 (registry WHOIS, checked 2026-11-27). The shop name in the API's shop settings is still "Hantesi-Mongolia" and the
domain stays `dino-craft.lol` until the new name and its `.mn` domain are bought. Until then, docs
call the store "Homely".

Shortlist (lead, 2026-11-27). Free means the `.mn` registry's WHOIS said "Domain not found" on
2026-11-27; the owner confirms on datacom.mn before buying. A web search found no Mongolian shop
with any of these names; Facebook and the trademark register were not checked.

| Name | Meaning | `.mn` free | Note |
|---|---|---|---|
| Тустай | useful, helpful | tustai.mn | Lead's pick: says what we sell; one Latin spelling |
| Манайх | our home | manaikh.mn, manaih.mn | Warmest; common word, hard to find in search |
| Тухтай | cozy, comfortable | tukhtai.mn, tuhtai.mn | Two Latin spellings: buy both |
| Тав | comfort (тав тух) | tav.mn | Short; also means "five" |
| Homey | homelike | homey.mn, homie.mn | Closest to Homely; buy both spellings |

Taken on 2026-11-27: gertee, gerly, saruul, ail, togoo, amar, bair, toono, dulaan, ger, nest, belen.

## What we sell

Household and kitchen appliances first, then home goods. The category tree is modelled on
shoppy.mn's but smaller, and is three levels deep:

- **Цахилгаан хэрэгсэл**
  - Гэр ахуйн цахилгаан хэрэгсэл: Тоос сорогч & Робот цэвэрлэгч · Агааржуулагч & Агаар
    цэвэршүүлэгч · Халаагуур & Хөргүүр · Индүү
  - Гал тогооны цахилгаан хэрэгсэл: Шарах шүүгээ & Плитка · Будаа агшаагч & Битүү чанагч ·
    Богино долгионы зуух · Ус буцалгагч & Цэвэршүүлэгч · Кофе чанагч · Туслах цахилгаан хэрэгсэл
- **Гэрийн**
  - Гэр ахуйн бараа: Хогийн сав, уут · Хайрцаг, цэгцлэгч сав, сагс
  - Гал тогоо & Хооллох хэрэгсэл: Хоол & Талх нарийн боов хийх хэрэгсэл · Грилл & Гадаа гал
    тогоо · Кофе & Цайны хэрэгсэл · Гал тогооны туслах хэрэгсэл · Хооллох & Хоол гаргах хэрэгсэл ·
    Хундага аяга & Ундны сав · Хутга & Ганбанз · Хоол идэх хэрэгсэл · Хүнс & Амтлагчийн сав
- More to come.

The owner wants the categories shown to customers more conveniently than shoppy.mn does
(research: M17.1).

## References the owner likes

shoppy.mn (category organisation), 1688.com, and Shopify's
[best ecommerce sites](https://www.shopify.com/uk/blog/best-ecommerce-sites) list.

## Customers

People aged 30–50 who work in offices or live in apartments (owner, 2026-11-27). Assumed, to
confirm: they shop mostly on phones and pay with QPay.

Prices are much lower than shoppy.mn's (owner, 2026-11-27), so price is the main reason to buy
here. Inference for design (M17.2): readable type at phone size, prices large and easy to compare,
and the facts an apartment buyer checks (size, power, capacity) shown without opening tabs.

## The brand (2026-12-23)

Built on two ideas from Paul Jun's "Brand as software" (pauljun.substack.com/p/brand-as-software):
a brand is what a company believes and how it then behaves, and it should stay recognisable while
it moves between quiet and loud.

**We believe** getting good things for the home should be light work.

**Slogan** (owner, 2026-12-23): «Чанартай, шинэлэг бараа нэг дор». The owner wanted a general retail
line in place of «Гэрийн ажил хөнгөхөн». Said on the home page, in the footer and on the share
picture; the code reads it from `home.heroLine1` and `home.heroLine2` in `messages/mn.json`.

**So we behave like this**

- Things float above their shadow: the h in the logo, the drawn products, the empty cart.
- Prices, delivery and stock are plain facts, in plain words, without jokes or pressure.
- The visitor is in charge: gravity can be switched on, and everything, logo included, stands still.

**Quiet and loud**

| Mode | Where | How |
|---|---|---|
| Silent | Checkout, payment, order, account, errors about money | Logo, facts, one violet button. No objects, no jokes |
| Quiet | Lists, product page, cart | Grey page, lilac stages, a soft shadow under drawings |
| Playful | Home hero, empty cart, missing page | Floating objects; the hero's words are plain, the other two get one light sentence |
| Loud | Shared links, social posts, packaging | Solid violet, large white logo, big objects |

Without the logo it should still be ours: violet and lilac, one very heavy typeface, household
objects off the ground, a shadow below them. One of these alone is not the brand.

### Logo

Approved by the owner on 2026-12-23. "hantesi" in heavy lowercase. The **h is also a chair**, let go above its pink shadow.

- Violet on light, white on violet or dark, ink for one-colour printing. The shadow stays pink.
- "Mongolia" is not drawn: it is too small to read in a phone header. The full name stays in the
  page title, the copyright line and what screen readers say.
- The icon is the h alone on violet. Below 100 px wide use the icon, not the wordmark.
- Keep the h's width free around it. Don't tilt the whole word, outline it, or recolour one letter.
- Not a violet word with a pink dot: shoppy.mn's logo is purple with a coral dot.
- The logo spells the shop's current name. If the name in shop settings changes, the header shows
  the new name as text until new letters are drawn. The h idea only survives a name starting with h.

### Voice

Mongolian only (ADR-0015 amendment 10). Short, warm, specific. At most one light sentence on a
screen, always about lightness, never about the customer, and never where money or an error with an
order is involved. No "Тавтай морил" headlines and no filler.

| Place | We say |
|---|---|
| Empty cart | Хөнгөхөн сайхан. Гэхдээ нэг данх багтана. |
| Missing page | Энэ хуудас хөөрөөд явчихжээ. |
| Payment failed | What happened and what to do next. No joke |

### Where the brand lives

The code is the source, not this page. Colours: `apps/storefront/src/styles/brand.css`. Logo:
`src/ui/brand/logo.json`. Words: `messages/mn.json`. `node apps/storefront/scripts/render-brand.mjs`
makes the browser and phone icons, the share picture and the files in `apps/storefront/brand/`
from them; never redraw those by hand. Look and layout rules: [weightless.md](weightless.md).

## Earlier direction (owner, 2026-12-09), replaced on 2026-12-23

**A, price first**, chosen from three directions drawn in M17.1 (private design canvas; B "calm
home store" and C "facts first" were the others). A shop for busy people who come for a low price:

- The price is the largest text on every product card; every card has its own add-to-cart button.
- Onest (has Mongolian Ө and Ү), white ground, one cool grey family, one deep green accent
  (#0b6b4f), corners 10–12 px.
- Phones: a full-width search field on the first screen, a one-line delivery strip, a labelled
  bottom bar (Нүүр, Ангилал, Сагс, Миний); categories as a side rail with the subcategories beside it.
- No delivery day is promised ("маргааш" was dropped, owner 2026-12-09: orders can arrive the same
  day); a real time comes back only with a rule, such as an order cut-off hour.
- Later, direction C ("facts first"): once many products have photos, the shop moves to C (PLAN
  M21; all three directions in `directions.md`). C needs product specs, which the API doesn't
  have yet.
- Risk to manage: looking like a discount marketplace. Kept calm by one accent, one grey family and
  photos shot to `photography.md`.
