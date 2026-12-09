# ADR-0008: Storefront = Next.js App Router; Saleor Storefront UI adapted under FSL

Status: Accepted (2026-11-06), amended 2026-11-19 (see "Amendment"), 2026-11-27 ("Our own look") and 2026-12-09 ("shadcn/ui on Tailwind 4")

## Context
`../saleor-storefront` ("Paper") is licensed FSL-1.1-ALv2 (Functional Source License), not BSD. It
uses Next.js App Router, server components, urql and Tailwind.

## Decision (2026-11-06)
Next.js (App Router) + Tailwind for the storefront (the Macaw requirement applies to the dashboard
only). Catalog pages are server components calling the API with `fetch` + typed documents;
cart/checkout mutations go through Server Actions so the checkout token stays in an HttpOnly
cookie on the storefront domain. We read Saleor Storefront for structure and flows but write our
own code.

## Amendment (2026-11-19, owner decision)
The owner wants the storefront to look and behave like Paper, reusing its code as much as is
sensible. The last sentence of the decision is replaced by:

- **UI is adapted from Paper.** Markup, Tailwind classes, design tokens (`brand.css`, the Tailwind
  config), component structure and client-side UI behaviour may be copied and adapted.
- **Logic stays ours.** The data layer, sessions and auth, cart, checkout and payment logic are
  written for our API (ADR-0015). Paper's versions are tied to Saleor channels, JWTs and app tokens.
- **Every adapted file starts with:**
  ```
  // Adapted from saleor-storefront: src/<path> (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
  // See THIRD_PARTY_LICENSES.md
  ```
  Adapted files stay under FSL-1.1-ALv2 (its terms cover "all copies, modifications and
  derivatives"); the full text is in `THIRD_PARTY_LICENSES.md`. Each one becomes Apache-2.0 on the
  second anniversary of the Paper version it came from.
- **Permitted purpose.** FSL allows any use except a *Competing Use*: offering the software to
  others in a commercial product or service that substitutes for Paper or offers substantially
  similar functionality. Running our own shop on it is not that. **Never package, sell or host
  this storefront for others as a storefront template or service.** (Owner's reading of the
  license; not legal advice.)
- **No Saleor or Paper trademarks**: no Paper logo, name or "Paper sign". The shop name is used,
  as in the dashboard (M1.1.6).

## Amendment (2026-11-27, owner decision): our own look
The owner finds the storefront generic ("boring", "AI slop") and wants the shop, now named
**Homely**, to have its own taste (PLAN M17). Changes to the 2026-11-19 amendment:

- **The visual language is ours.** Colour, type, spacing, imagery, the choice of icons and the
  composition of editorial sections (home, category landing pages, navigation) are designed by
  the lead with the owner and recorded in `docs/design/`. They are not copied from Paper.
- **Paper's structure stays where it serves us.** Page structure, flows, accessibility behaviour
  and component skeletons may still be adapted under the 2026-11-19 rules.
- **Headers:** a file adapted from Paper keeps its FSL header after restyling, because it is still
  a derivative. A file written new for the redesign has no header. Nobody rewrites a Paper-derived
  file just to drop its header.
- The dashboard is unaffected: it still matches Saleor Dashboard.

Consequences: + the shop's look fits its products and customers. − There is no Paper source to
compare visual details against, so design review becomes the lead's screenshot review
(`scripts/ai/shots.sh`) plus the owner's sign-off.

## Alternatives
- Vite SPA storefront: simpler, but no SSR/SEO and the checkout token ends up in JS-readable storage.
- Remix/React Router framework mode: viable; Next.js matches the reference and is the most common.
- Patterns only (the original decision): no license constraints on our code, but slower, and the
  result drifts from Paper's look.

## Consequences
- + SEO-friendly catalog, secure checkout token, close visual parity with Paper.
- + Each adapted file can be compared with its source line by line.
- − Part of `apps/storefront` is FSL-licensed, not freely relicensable, until each file's
  Apache-2.0 date. The repo is public, so the license text and headers must be kept.
- − Server components/Server Actions are an additional mental model to learn.

## Amendment (2026-12-09, owner decision): shadcn/ui on Tailwind 4
The owner chose direction A for Homely (`docs/design/brand.md`) and asked whether to rewrite the
storefront's components with shadcn/ui and Tailwind. Decided:

- **Tailwind 4.** Configuration lives in CSS (the `@theme` block in `src/app/globals.css`); the
  tokens stay in `src/styles/brand.css`.
- **shadcn/ui is the source of UI primitives** (button, input, sheet, dialog and the like, on
  Radix), in shadcn's standard folder `src/components/ui/` (alias `@/components/ui`). Its CLI
  copies the code there; the code is then ours to edit. No licence notice is kept for it (owner,
  2026-12-09).
- **Rebuilt area by area, not in one go** (PLAN M17.3–M17.7: navigation, home, product list and
  card, product page, cart, checkout and account looks). Data, cart, checkout and auth logic stay as
  they are; the e2e golden paths stay green after every step.
- **Headers:** unchanged from 2026-11-27. shadcn/ui components and files written new have no
  header; a Paper-derived file that is only restyled keeps its FSL header.
