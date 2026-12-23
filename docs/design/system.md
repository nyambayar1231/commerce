# Homely design system (direction A, "price first")

Written 2026-12-09 (PLAN M17.2d). Rules for using the tokens. The values live in code:
`apps/storefront/src/styles/brand.css` (tokens), `apps/storefront/src/app/globals.css`
(`@theme inline`: how Tailwind reads them) and `apps/storefront/src/components/ui/` (shadcn/ui
primitives). Why the shop looks like this: [brand.md](brand.md). What we never do, with
screenshots: [anti-patterns.md](anti-patterns.md).

These rules apply to everything built or touched from M17.2 on. Paper's components in
`src/ui/components/` are rebuilt area by area (M17.3 to M17.7) and follow these rules once they
are touched.

## 1 Colour roles

One accent (green), one cool grey family, white ground.

| Token (Tailwind) | Value | For | Never |
|---|---|---|---|
| `background`, `card`, `popover` | white | page, cards, menus, dialogs | |
| `foreground` | #15171a, 18:1 | text, **prices**, icons | |
| `muted-foreground` | #5b616b, 6.2:1 | secondary text: labels, counts, stock notes, inactive tabs | the price, the product name, anything needed to buy |
| `secondary`, `muted`, `accent` | #f2f3f5 | grey panels, the search field, image wells, the footer; `accent` is shadcn's hover fill, not the brand colour | text colour |
| `primary` | #0b6b4f, white text 6.5:1 | the main action, links, the current tab, selected states | large backgrounds or bands, prices, headings, decoration |
| `ring` | the green | focus rings | anything else |
| `destructive` | #cc272e, 5.4:1 | errors, destructive actions (delete, cancel an order) | sale prices, "hurry" messages |
| `success` | #278733, 4.6:1 on white | confirmed outcomes (order placed, saved) | stock levels, decoration, text on `secondary` (4.1:1) |
| `border` | #e3e5e8, below 3:1 | dividers, card edges (decorative only) | the only edge of a control |
| `input` | #8e939a, 3.1:1 on white | field, checkbox and outline-button borders | dividers; bordered fields on `secondary` (2.8:1 there) |
| `bestseller` | #956b3b, 4.7:1 on white | the bestseller badge only (Paper's; reviewed in M17.5) | anything else, text on `secondary` (4.3:1) |

- **No raw colours** in components: no hex, `rgb()`, `bg-white`, `text-black`, `bg-gray-*`. Use the
  tokens, with an opacity modifier if needed (`bg-primary/90` for hover, `bg-foreground/50` for a
  dialog scrim). Check:
  `grep -rnE "(bg|text|border)-(white|black|gray|zinc|neutral|slate)|#[0-9a-fA-F]{6}" apps/storefront/src --include=*.tsx`
  (no hits since M17.5).
- Contrast: text at least 4.5:1, controls and focus rings at least 3:1 (measured from the
  `oklch()` values, 2026-12-09). `foreground`, `muted-foreground`, `primary` and `destructive` pass
  on white and on `secondary`; `success` and `bestseller` text passes on white only. Forms sit on
  white: a bordered field on `secondary` falls to 2.8:1. `border` is decorative and has no
  contrast duty.
- No dark bands: the `inverse` tokens for them were deleted in M17.8b (unused since the dark footer
  went, M17.2c3). Don't bring them back.
- Light only. `dark:` classes from shadcn stay inert (tied to a `.dark` class we never set).

## 2 Type

One family: **Onest** (`next/font`, weights 400 to 700, Latin, Cyrillic and their extended sets, so
Ө, Ү and ₮ are in the font). No second family, no serif or script accent words.

| Class | Size (phone → desktop) | Weight | For |
|---|---|---|---|
| `text-display` | 32 → 48 px | 700 | the home hero only, at most once per page |
| `text-h1` | 24 → 32 px | 700 | the page title, once per page (the product page is the exception: its price is the largest text, `text-3xl`/`4xl` bold, and the name `h1` is `text-xl`/`2xl` medium, direction A, M17.6a) |
| `text-h2` | 20 → 24 px | 600 | section headings |
| `text-h3` | 17 → 20 px | 600 | subsections, card groups |
| `text-lead` | 16 → 18 px | 400 | one intro paragraph |
| `text-base` | 16 px | 400 | body text and every form field |
| `text-sm` | 14 px | 400/500 | secondary text: labels, meta, captions |
| `text-xs` | 12 px | 500 | badges and the labels under tab icons (the bottom bar, the account tabs on phones) only |

- **Prices** are the largest text on a product card and on the first screen of the product page:
  `font-bold tabular-nums`, `text-foreground`, formatted with `formatMoney`
  (`apps/storefront/src/lib/format.ts`), never built by hand: the number, then ₮, no space
  ("5,000₮", owner 2026-12-09). A starting price is "30,000₮-өөс" (₮ reads "төгрөг", so the ending
  is always "-өөс"). Money maths: `@commerce/contracts`.
- **Which amounts are bold** (M17.7, settled in M17.8a): the amount to pay is bold. In a summary
  that ends in a total (checkout, the order page, an account order) only the total is bold; the
  rows above it (items, delivery) are `tabular-nums text-foreground` at normal weight. The cart
  page has no total, so its line totals and item subtotal are bold. A unit price under a name is
  `text-sm tabular-nums text-foreground`. An amount is never `muted-foreground`.
- **Mongolian Cyrillic**: no all-caps and no letter-spacing on labels (`uppercase tracking-wide`
  makes Cyrillic words long and hard to read; Paper's `text-eyebrow uppercase` goes when a page is
  touched). Long words wrap (`break-words`); never truncate a product name to one line on phones
  (two lines, then an ellipsis).
- Sentence case for buttons and headings: "Сагсанд хийх", not "САГСАНД ХИЙХ".
- Body text keeps Tailwind's line height (1.5); headings use the tokens' tighter values.

## 3 Spacing and layout

- Tailwind's 4 px scale. Use 4, 8, 12, 16, 24, 32, 48 for gaps and padding; `py-section-sm|md|lg`
  between full-width bands. Don't invent `py-[37px]`.
- Page gutters come from the container utilities (`container-content`, `container-nav`, ...):
  16 px on phones, 24 from `sm`, 32 from `lg`. Don't add side padding of your own.
- Breakpoints: below `md` is the phone layout (bottom bar, scrolling header); `md` is the tablet
  layout (sticky header, menu button); `lg` adds the nav row. Design phone first.
- **The first phone screen sells**: the search field and products or categories are visible
  without scrolling. No decorative band taller than about 120 px above them.
- Fixed chrome: read `--header-height` and `--bottom-bar-height`, never hard-code them. Anything
  fixed to the bottom below `md` sits at `bottom-[var(--bottom-bar-height)]`; `BrowseChrome`
  already pads the page for the bar.
- Touch targets at least 44 × 44 px (bottom-bar tabs are 64 px tall). Spacing between two tap
  targets at least 8 px.

## 4 Shape and depth

- **Corner lock**: buttons and button-like links 10 px (`rounded-button`); fields, the search
  field, cards, tiles, image wells, sheets and dialogs 12 px (`rounded-lg`, `rounded-card`); counts,
  badges and avatars are round (`rounded-full`). No other radius.
- **Borders before shadows.** `shadow-card` only when a card must lift off a grey panel;
  `shadow-elevated` for menus and popovers; `shadow-overlay` for dialogs and sheets. No glow, no
  coloured shadow.
- No gradients and no glass (blur) effects, except the dark scrim a dialog needs.

## 5 Motion

- `duration-fast` (150 ms) for hover and press; `duration-base` (250 ms) for sheets, drawers and the
  bottom bar's dialog; `duration-slow` (400 ms) rarely. `ease-standard`; `ease-emphasized` for
  things entering the screen.
- Under `prefers-reduced-motion`, movement becomes a fade or nothing (`motion-safe:`).
- Content never animates in for show. Skeletons appear only after `--skeleton-delay` (300 ms), so
  fast pages don't flash.

## 6 Imagery

- Shooting and editing: [photography.md](photography.md). Product images sit square in a grey
  well (`bg-secondary rounded-card`), `object-contain`, so every product is framed the same.
- **No photo**: the card keeps its square well with a small outline icon and "Зураг байхгүй"; on
  the product page the empty well is capped so the price and the main button stay on the first
  phone screen (built in M17.5 and M17.6).
- Category tiles show a photo or are plain text tiles on `secondary`. Never a gradient standing in
  for a photo, never white text on a placeholder.
- Never invent product images (no AI-generated product photos, no photos of a different model).

## 7 Components (`src/components/ui/`)

| Component | Sizes | Rules |
|---|---|---|
| `Button` | `default` 44 px, `sm` 36, `lg` 48, `icon` 44, `icon-sm` 36 | One green (`default`) button per view: the main action (Сагсанд хийх, Захиалга баталгаажуулах). A product grid repeats its card's green "Сагсанд хийх" on every card (M17.5b, mockup A): the same action for each item counts as one. Others are `outline` (second actions), `secondary` (low emphasis), `ghost` (icon buttons in chrome and menus), `destructive` (delete, cancel), `link` (inline). `lg` for the page's main action on the product page and in checkout; `sm` for dense rows (quick add on cards, filters). A link styled as a button is `<Button asChild><Link/></Button>`. Disabled is grey; a disabled link uses `aria-disabled`. Sold out shows "Дууссан" disabled, never a working button. |
| `Input` | 44 px, 16 px text | Always with a visible label (never the placeholder as the label). Errors under the field in `destructive`, linked with `aria-invalid` and `aria-describedby`. Paper's form fields move to `Input` in M17.7. |
| `Badge` | 12 px text, round | Counts (the cart) and statuses (Дууссан). Never decoration. The count is also in the accessible name. |

- **Chrome** (M17.2c3): `header-frame.tsx` (phones: name and cart, then the full-width search;
  from `md`: sticky one row; from `lg`: nav row), `nav/bottom-bar.tsx` (phones: Нүүр, Ангилал, Сагс,
  Миний; the current tab is green with `aria-current="page"`), `footer.tsx` (light grey).
- **Links** (M17.7): green (`text-primary`). Inside a sentence also underlined (`font-medium
  underline underline-offset-4`): colour alone does not mark a link in text (WCAG 1.4.1). On
  their own line or beside a heading ("Сагс засах", "Нууц үгээ мартсан уу?"): no underline at
  rest, `hover:underline`, `inline-flex min-h-11 items-center`.
- **Radios and checkboxes** are drawn by `@tailwindcss/forms` (from Paper), not natively, so
  `accent-*` does nothing on them. `globals.css` sets the plugin's checked fill to `primary` and its
  focus rings and field focus borders to `ring` (M17.8c3); a new control needs no class for that.
- **Two forms in one view** (checkout's shipping step, account settings): only the step's main
  action is green; the other form's submit is `outline` (`SubmitButton variant`).
- **One label per intent**: reuse the message key that already says it (`pdp.addToCart` and
  `plp.quickAdd` are both "Сагсанд хийх"). A new wording for an existing action needs the owner.
- **Adding a shadcn component**: `pnpm --filter @commerce/storefront exec shadcn add <name>`, then
  change its `cn` import to `@/lib/utils` (Biome refuses the CLI's), size it to this file (44 px
  controls, the corner lock, tokens only), and screenshot it at 390 and 1440. No licence header
  (owner, 2026-12-09; ADR-0008).

## 8 States

Every page and component ships all of its states, not only the happy one:

- **Loading**: a skeleton with the final layout's shape and size (no layout shift), delayed 300 ms.
- **Empty**: says what happened and offers one action (the empty cart: "Сагс хоосон байна" and
  "Бүтээгдэхүүн үзэх").
- **Error**: inline, specific, in Mongolian, with what to do next. No raw error codes.
- **Sold out** and **no photo**: as in sections 6 and 7.

## 9 Copy

Mongolian only, plain and specific (brand.md, Voice). No "Тавтай морил" headlines, no filler. No
promise the shop can't keep: no delivery day ("маргааш" was dropped, owner 2026-12-09), no
"only 2 left" or countdowns unless real data and a rule stand behind them.

## 10 Before a UI step is done

1. Count: accent hues 1 (green); radii only from the corner lock; raw colours 0 (the grep in
   section 1); emoji in the interface 0; gradients 0; labels per intent 1; touch targets 44 px.
2. Screenshots at 390 and 1440 px (`scripts/ai/shots.sh`), checked against
   [anti-patterns.md](anti-patterns.md).
3. Workers: agent-browser at both widths, then the owner's Chrome (AGENTS.md "Browser checks").
4. `pnpm e2e` (axe runs on every golden path).
