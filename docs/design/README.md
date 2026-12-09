# Design (storefront)

The storefront's shared design knowledge. Every role reads only the files and sections its brief
names. Owner decision 2026-11-27 (ADR-0008, "Our own look"; PLAN M17): Homely has its own visual
language, and Paper's page structure stays. The dashboard keeps following Saleor Dashboard.

Code is the source of truth for tokens (`apps/storefront/src/styles/brand.css`). These files say
what the tokens are for and how to use them.

| File | What | Written in |
|---|---|---|
| [brand.md](brand.md) | Who Homely is, what it sells, customers, voice | M17.0–M17.1 |
| [photography.md](photography.md) | Image spec for product and category photos | M17.1 |
| [research/](research/) | Sourced research reports the design decisions cite | M17.1 on |
| [system.md](system.md) | Rules on top of the tokens: colour roles, type, spacing, shape, motion, imagery, components, states | M17.2 |
| [anti-patterns.md](anti-patterns.md) | What we never do, with screenshots of our own pages (`anti-patterns/`) | M17.2 |
| `screens/` | Approved screenshots: the examples implementers copy | from M17.3 |
