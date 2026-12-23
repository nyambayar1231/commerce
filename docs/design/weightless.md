# Weightless: the storefront's look

2026-12-23, branch `ai/weightless`. The owner rejected the earlier looks as boring and asked for a
futuristic, creative shop. Where this file disagrees with `brand.md`, `system.md` or
`anti-patterns.md`, this file wins; what those say about honesty, access and speed still holds.

## Research

Seen in a browser on 2026-12-23. Dyson and Gentle Monster blocked the visit; Nothing and Flying
Tiger were mostly hidden behind pop-ups.

**Sentry** (sentry.io/welcome) is memorable for five reasons, and colour is the least of them:

1. One idea, bugs, runs through the headline, the drawings and the jokes.
2. Lettering is the picture: the headline fills the screen in a typeface of its own.
3. A character does things: hands type, hold a mug, point. Objects overlap the letters.
4. A "marketing mode" switch lets the visitor turn the show off.
5. The product parts stay sober: plain text, clear buttons, real screens.

**Shops**

| Shop | What it does | Taken from it |
|---|---|---|
| Teenage Engineering | Objects alone on flat grounds, uneven tile sizes, small drawn icons as navigation | The object is the decoration |
| MSCHF | The catalogue is a list of huge lines of type | The category list (now calmer) |
| Liquid Death, Graza | One loud flat colour, a joke in the copy, normal buying controls | The tone, plain buttons |
| Balmuda | Appliances photographed like characters | Appliances can carry a page |

**Studies.** NN/g: people forgive small problems in an attractive design, not large ones
(nngroup.com/articles/aesthetic-usability-effect). Baymard: product lists must stay easy to compare
(baymard.com/guidelines/533-list-layouts-for-mixed-product-catalogs). So the play lives on the home
page and in feedback; lists, cart and checkout stay ordinary. We found no solid evidence that
animation by itself raises sales.

## The idea

In this shop things have no weight. (The words no longer say so: the slogan is in `brand.md`.) The first version was orange, with a full-screen
headline and motion everywhere. The owner found it too much the same day and asked for Sentry's
colours, so the play is now one small moment and the rest of the shop is quiet.

- **A few things float** beside the home headline, in an area of their own. They can be caught and
  thrown, and never cover the text.
- **Gravity is a switch** next to them. On, everything drops and decorative motion stops. It is
  remembered on the device, and on by default for visitors who asked for less motion.
- **Drawn objects stand in for missing photos** (84 of 92 products on production). The kind comes
  from words in the product's name (`kinds.ts`), a parcel when none fits, always labelled "Зураг
  байхгүй". A real photo always replaces the drawing.

## Rules

- Sentry's palette: light grey page (#efefef), ink text (#191919), violet (#6c47f5) for the main
  action, links, focus and the current tab, near-black purple (#181225) for the dock and footer.
- Pink (#ff4bc1) is a small accent only, never text on grey. Lilac stands behind drawn objects.
- In product lists the cart buttons are grey; violet is for the page's one main action.
- Roboto Flex 1000 for the shop's name and headings; Onest for everything else. The display file
  has no ₮, so prices are Onest.
- Nothing tilts, flies or moves outside the hero, except the logo's h and a slow bob on empty and
  error screens. Drawn products stand still above a lilac shadow.
- The 3D code loads only after the page has loaded. Without WebGL, or with data saving on, the
  pictures stay.

New objects: add a model in `apps/storefront/src/ui/weightless/models.ts`, then run
`node apps/storefront/scripts/render-objects.mjs`.
