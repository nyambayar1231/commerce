# ADR-0017: Owner assistant on OpenClaw, reading the API through a query-only app token

Status: Accepted by the owner on 2026-12-09 (M20.1). Owner decisions behind it: PLAN M20 (2026-12-09):
a private assistant for the owner on Telegram, OpenClaw with OpenCode Go, first on the owner's Mac
and later on the production server.

## Context

The owner wants an always-on assistant in a chat app that answers questions about the shop from
live data: today's orders and sales, orders that are unpaid or not shipped, low stock, one order,
one product. Research (`.ai/research/r-openclaw.md`, 2026-12-09; the deciding claims re-read by the
lead) settled the frame:

- **OpenClaw** (MIT, v2026.12.5) is a self-hosted gateway: one process owns the chat channels,
  sessions, tools and model calls. Telegram is an official channel. Its trust model supports one
  trusted operator per gateway and says "Not supported: one shared gateway/agent used by mutually
  untrusted or adversarial users". One owner is the supported case; a public customer bot is not
  (that is M18, built in our API).
- **OpenCode Go** is bundled as a provider (`opencode-go/<model>`). Its terms allow only "your own
  internal use" and ban auto-responders and "processes that run or are activated while you are not
  logged into the Services". It has a 5-hour cap (20 %) and a weekly cap (50 %) of the monthly
  allowance, shared with the AI team. So: the owner's own use, model calls only when the owner
  writes.
- **External tools** reach OpenClaw as MCP servers; MCP tools go through the same tool profile and
  policy as built-in tools. Built-in `exec`, files, web and browser tools exist and must be off.
- Our API authenticates a request by a session token (cookie or `Authorization: Bearer`) of a
  user (ADR-0006, ARCHITECTURE §7). Permissions are staff-only (§8). There is no credential for a
  program, and storing the owner's password or session in a chat bot is unacceptable.
- **Saleor's answer** for programs is the App: `App` with permissions and `AppToken`s
  (`../saleor-core/saleor/app/models.py`; the token stored hashed, `token_last_4` shown), sent as
  `Authorization: Bearer`, managed with `appCreate`, `appTokenCreate`, `appTokenDelete`,
  `appDelete` under `MANAGE_APPS`. A request then has either a user or an app as its requestor.

## Decision

1. **Apps and app tokens, with Saleor's names and shape.** Tables `app` (name, is_active,
   created_at) with `app_permission` (app, permission) and `app_token` (app, name, `token_hash`
   SHA-256, `token_last_4`, created_at). GraphQL: `apps`, `app(id)`, `appCreate(input: {name,
   permissions})` (returns `authToken` once, as Saleor's `AppCreate` does), `appUpdate`,
   `appDelete`, `appTokenCreate` (returns `authToken` once), `appTokenDelete`. All require the new
   permission `MANAGE_APPS` (Saleor's name), held only by staff users, never by apps. An app may be
   granted only permissions the creating staff user holds (Saleor's rule). Only "local" apps:
   no manifest, install flow, webhooks or app extensions.
2. **The requestor.** `Context` gains `app: AppRequestor | null`. A Bearer token is looked up as a
   session first and, when no session matches, as an app token by its SHA-256 hash. When an app
   is found and active, `user` stays `null` and `permissions()` returns the app's permissions.
   `requirePermission` accepts a staff user **or** an app. The other places that test
   `ctx.user?.isStaff` before reading permissions (unpublished products, menus and pages,
   `User.orders`) use one helper, `hasPermission(ctx, code)`, so the rule lives in one place.
   `me` stays `null` for an app, as in Saleor.
3. **App tokens are query-only (deviation from Saleor).** A request authenticated by an app
   token may run only `query` operations; a `mutation` is refused with `PermissionDenied` before
   any resolver runs. Saleor lets apps write. We have no app that needs to write, and a leaked
   read token then cannot change orders, stock or prices. Lifting this needs an ADR amendment
   and a per-app setting.
4. **Two order filters, Saleor's names:** `OrderWhereInput.createdAt: DateTimeRangeInput` and
   `OrderWhereInput.chargeStatus: OrderChargeStatusEnumFilterInput`. The assistant needs "orders
   of a day" and "unpaid orders"; the dashboard can use them later. No reporting queries are added:
   the MCP server sums the orders it reads (a small shop; capped, see 5).
5. **The assistant MCP server `apps/assistant-mcp`.** A stdio MCP server (dependency
   `@modelcontextprotocol/sdk`, approved by the owner on 2026-12-09, with `zod`, the version the SDK
   itself uses, for its `McpServer` tool schemas) that OpenClaw starts as a
   child process. It holds the API URL and the app token in its environment, and runs only fixed
   GraphQL query documents, typed by codegen from `apps/api/schema.graphql`. It is read-only twice:
   by having no mutation documents and by the token (3). Tools (names and descriptions in English,
   answers as compact JSON the model words in the owner's language):

   | Tool | Arguments | GraphQL | Returns |
   |---|---|---|---|
   | `sales_summary` | `from`, `to` (dates, Asia/Ulaanbaatar) | `orders(where: {createdAt, status})`, paged | count, total (`@commerce/contracts`), by status, by charge status |
   | `orders_needing_action` | — | `orders(where: {status: UNFULFILLED/PARTIALLY_FULFILLED})` and `chargeStatus: NONE/PARTIAL` | number, date, customer email, total, what is missing |
   | `get_order` | `number` | `orders(search)` then `order(id)` | lines, totals, charge and fulfilment status, shipping city, events summary |
   | `low_stock` | `threshold` (default 3) | `products` with variants and stocks, paged | variant, SKU, quantity, allocated, per warehouse |
   | `search_products` | `query` | `products(search)` | name, price, stock, published |
   | `customer_orders` | `email` | `customers(search)` then `User.orders` | the customer's last orders |

   Every tool caps what it reads (at most 500 orders or variants per call, then it says the
   answer is partial) and returns no addresses beyond the city, no phone numbers and no payment
   references. Dates are interpreted in `Asia/Ulaanbaatar`.
6. **OpenClaw locked down** (exact config written in M20.5 from
   `.ai/research/r-openclaw-config.md`): one agent; the tool profile `messaging` plus only the
   `assistant-mcp` tools by concrete name in `tools.gatewayPolicy`; no `exec`, files, web,
   browser, sessions or agent-to-agent tools; no ClawHub skills; no memory writes; no cron,
   heartbeat or other scheduled model calls. A fresh install makes model calls nobody typed, and
   each is switched off: memory "dreaming" (it creates a nightly cron job), the pre-compaction
   memory flush, `promptCacheKeepWarm`, and Skill Workshop's background review (research
   2026-12-09, `.ai/research/r-openclaw-config.md` §4; verified on the installed version in M20.5); Telegram with `dmPolicy: "allowlist"` holding only the
   owner's Telegram user id and groups off; the gateway on loopback; `openclaw security audit`
   clean; model `opencode-go/deepseek-v4.1-flash` with no fallback provider; the OpenClaw version
   pinned and updated by hand after reading the release notes.
7. **Hosting.** First the owner's Mac (launchd service, M20.5); later the production EC2 instance
   as its own Compose service on its own Docker network, reaching the API only through its public
   URL and blocked from the instance metadata service, or a separate instance if memory doesn't
   fit (M20.7).

## Alternatives

- **The owner's staff session in the bot:** no. A 14-day sliding session with full write rights
  in a chat process, renewed by hand.
- **A dedicated staff user with a limited permission group:** works with no new tables, but the
  account has a password, can log in to the dashboard, and our permissions are `MANAGE_*` (read and
  write). Apps are Saleor's model for programs and give query-only (3).
- **An MCP endpoint inside the API (`/mcp`):** exposes a second public interface to maintain and
  secure. The stdio server next to OpenClaw needs no new public surface and uses the GraphQL API
  like any client.
- **OpenClaw's `exec`/`web_fetch` calling GraphQL:** a general-purpose tool in the model's hands;
  rejected by OpenClaw's own security guidance.
- **A cheaper path without OpenClaw (a small Telegram bot of our own):** less to secure, but the
  owner chose OpenClaw (PLAN M20).

## Consequences

- New concept in the API: the app requestor. Every permission check goes through
  `requirePermission` or `hasPermission`; a test proves an app token can't run a mutation, can't
  manage apps, and sees only its permissions.
- ARCHITECTURE §4 deviations table gains the query-only row; §7 and §8 describe apps and
  `MANAGE_APPS`; §14 describes the assistant.
- The token is a long-lived secret on the owner's Mac. It is revoked with one click in the
  dashboard (`appTokenDelete`); `docs/assistant.md` says how.
- The assistant spends the OpenCode Go allowance the AI team uses; M20.6 checks the usage.
- OpenClaw ships security fixes most weeks; a pinned version means the owner or the lead updates
  it deliberately (`docs/assistant.md`).
