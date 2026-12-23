# Architecture

Status: **Accepted** (2026-11-06). Decisions marked *(ADR-NNNN)* are explained in
`docs/adr/`. Reference paths are relative to this repo's parent directory
(`../saleor-core`, `../saleor-dashboard`, `../saleor-storefront`).

---

## 1. System overview

```
 ┌────────────────────┐      ┌────────────────────┐
 │ apps/dashboard     │      │ apps/storefront    │
 │ Vite SPA, Macaw UI │      │ Next.js App Router │
 │ Glide, Apollo      │      │ RSC + Server Actions│
 └─────────┬──────────┘      └─────────┬──────────┘
           │ GraphQL over HTTP (cookie session, CSRF header)
           ▼                           ▼
 ┌──────────────────────────────────────────────────┐
 │ apps/api  — one Node process (modular monolith)  │
 │  GraphQL Yoga ─ Pothos schema (thin resolvers)   │
 │  ── modules ───────────────────────────────────  │
 │  shop · identity · catalog · inventory ·         │
 │  checkout · payments · orders                    │
 │  ── Drizzle ORM ────────────────────────────────  │
 └─────────────────────────┬────────────────────────┘
                           ▼
                   PostgreSQL 18 (docker compose)
```

- **Headless / API-first**: the dashboard and storefront are ordinary API clients with no
  privileged backdoor. Anything the dashboard does, a script holding a staff session can do too.
- **Modular monolith** *(ADR-0001)*: one deployable unit with one database, split into modules
  that own their tables and expose a small public interface.
- **One GraphQL endpoint** (`/graphql`) for both staff and customers, like Saleor. Permissions decide
  what each caller can see and do (§8).

### Repository layout

```
apps/
  api/          src/{server.ts, graphql/…, modules/<m>/…}, schema.graphql
  dashboard/    src/{app, components, <section>/{views,components,queries.ts,urls.ts}}
  storefront/   src/app/…
packages/
  contracts/    @commerce/contracts: dependency-free domain contracts shared by all apps
                (Money first; ADR-0012). Consumed as TS source.
  db/           @commerce/db: Drizzle client (getDb, closeDb, Db/Tx/Executor), schema/<module>.ts,
                drizzle/ migrations (ADR-0011). Consumed as TS source, no build step.
  tsconfig/     shared tsconfig bases
docs/adr/
docker-compose.yml
```

Shared packages are created only when two apps actually share code. Clients do **not** share a
GraphQL package: each one runs codegen against `apps/api/schema.graphql` itself.

---

## 2. Backend module boundaries

| Module | Owns tables | Responsibility | Saleor reference |
|---|---|---|---|
| `shop` | `shop_settings` | name, currency, default country, single-row config | `saleor/site/models.py` |
| `rateLimit` | `rate_limit` | rate-limit counters and blocks (login throttling, thumbnail generation) | `saleor/account/throttling.py` |
| `identity` | `user`, `address`, `session`, `permission_group`, `permission_group_permission`, `user_permission_group` | staff & customer accounts, login, sessions, permissions | `saleor/account/models.py`, `saleor/permission/` |
| `catalog` | `category`, `product`, `product_variant`, `product_media` | catalog structure, pricing (single channel), publication | `saleor/product/models.py` |
| `inventory` | `warehouse`, `stock`, `allocation` | stock levels, availability, allocation/deallocation | `saleor/warehouse/models.py`, `saleor/warehouse/management.py` |
| `checkout` | `checkout`, `checkout_line`, `shipping_method` | carts, address/shipping selection, price calculation, completion orchestration | `saleor/checkout/` |
| `payments` | `payment_transaction`, `payment_event` | recording authorize/charge/refund against a checkout or order; provider adapters | `saleor/payment/models.py` (`TransactionItem`, `TransactionEvent`) |
| `orders` | `order`, `order_line`, `fulfillment`, `fulfillment_line`, `order_event` | immutable order records, lifecycle, fulfillment, cancellation, timeline | `saleor/order/models.py`, `saleor/order/actions.py` |
| `jobs` | none (pg-boss owns the `pgboss` schema) | background jobs as a transactional outbox, the worker, outgoing email (M8.1, ADR-0009) | `saleor/celeryconf.py`, `saleor/core/tasks`, the user-email plugin |

**Rules:**

1. A module's tables are written **only** by that module's own code.
2. Other modules import only from `modules/<m>/index.ts`, which holds plain functions. No classes,
   DI container or event bus. The one exception is the GraphQL layer: a module may extend another
   module's GraphQL object (e.g. inventory adds `ProductVariant.stocks`) by importing that object's
   ref from the owning module's GraphQL file; its resolvers still read data through `index.ts`
   functions or loaders. The GraphQL layer is also where modules compose (owner, 2026-11-11):
   catalog's GraphQL files call `inventory/index.ts` for `productVariantCreate(stocks)` and the
   `stockAvailability` filter (inventory supplies the in-stock subquery as SQL, so `stock` is
   only queried by inventory code).
3. Cross-module functions receive the caller's transaction (`tx`) explicitly. That is how
   checkout completion spans `checkout`, `inventory`, `payments` and `orders` atomically.
4. Reads across modules also go through public functions or DataLoaders, so the dependency stays
   visible in the code.
5. Dependency direction is acyclic:
   `orders → inventory, catalog, payments, identity`; `checkout → catalog, inventory, payments,
   orders, identity`; `inventory → catalog`. `catalog`'s domain code depends on nothing (its
   GraphQL files may use `inventory`, rule 2).
6. Lock order for catalog and stock writes: product → variant → stock rows by `id`
   (`lockProductVariant`), so stock, variant and product writes can't deadlock. Checkout
   completion follows the same variant-before-stock order: checkout → variants (`FOR KEY SHARE`,
   by id, `lockVariantsForKeyShare`) → stock rows by id. Without the variant step a completion
   holding a stock row and inserting an order line (FK key-share on the variant) deadlocks with a
   stock write holding that variant (M5.4's race test shows "deadlock detected" without it).

**Inside a module:**

```
modules/catalog/
  index.ts         public API (re-exports selected service functions + types)
  service.ts       use cases: validation, business rules, transactions
  queries.ts       Drizzle queries (read models, filters, pagination)
  graphql.ts       Pothos types/queries/mutations — thin: parse → authorize → call service → map
  errors.ts        error code enum for this module (ProductErrorCode, …)
  *.test.ts
```

Table definitions live in `packages/db/src/schema/<module>.ts` (one file per module) so that
migrations are generated in one place. Ownership is unchanged: only the owning module's code
writes those tables. Every query and service function takes an `Executor` (`Db | Tx`) parameter
rather than calling `getDb()` itself, so callers decide whether it runs inside a transaction;
functions that must run in one take `Tx`, which the compiler enforces.

Resolvers contain no business rules. Services know nothing about GraphQL. This matches Saleor's
split between `saleor/<domain>/` (logic) and `saleor/graphql/<domain>/` (API), without the plugin
manager layer.

---

## 3. Domain entities and invariants

Identifiers: UUID primary keys (v7, time-ordered, generated by Postgres 18 `uuidv7()` defaults) *(ADR-0010)*. Orders also get a human-readable
`number` taken from a sequence, as Saleor does.

### Shop
- `shop_settings` is a single row: `name`, `currency char(3)`, `default_country char(2)`.
- **Invariant:** exactly one row (enforced by a `CHECK (id = 1)` primary key).

### Identity
- `user(id, email citext unique, password_hash, first_name, last_name, is_staff, is_superuser, is_active,
  is_confirmed, created_at, updated_at, last_login)`. Staff and customers share one table, like Saleor's `account.User`.
  Saleor's customers are the non-staff users plus staff users who placed an order (M7.3).
- `address(id, user_id null, first_name, last_name, street_1, street_2, city, postal_code, country, phone)`.
- `session(id, token_hash unique, user_id, expires_at, created_at, last_seen_at)` *(ADR-0006)*.
- `permission_group(id, name)`, `permission_group_permission(group_id, code)`,
  `user_permission_group(user_id, group_id)`.
- **Invariants:** email is unique case-insensitively. Permission codes come from a closed enum.
  Only staff users can belong to permission groups. At least one active superuser must remain
  (checked when a user is deactivated or demoted).

### Catalog
- `category(id, parent_id null, name, slug unique, description jsonb, description_plaintext, updated_at)`.
  Categories form a tree. As in Saleor, the parent is set only at creation (`categoryUpdate` can't
  re-parent), so cycles can't form. Saleor uses MPTT; we use `parent_id` plus recursive CTEs, which
  is simpler and fast enough at our size. `description` is EditorJS JSON, as Saleor.
- `product(id, category_id, name, slug unique, description jsonb, is_published, published_at, created_at, updated_at)`.
- `product_variant(id, product_id, sku unique null, name, price_amount bigint (minor units, ADR-0013), currency, track_inventory bool, weight_grams null, position)`.
- `product_media(id, product_id, image_key, content_type, alt ≤ 250, sort_order)` and
  `product_media_thumbnail(media_id, size, format, image_key)`: files live in S3 under
  `image_key`, thumbnails are made on demand in Saleor's sizes (ADR-0014).
- **Invariants:** publishing a product requires a category (Saleor's `PRODUCT_WITHOUT_CATEGORY`)
  and at least one variant (ours, `PRODUCT_WITHOUT_VARIANTS`); the last variant of a published
  product can't be deleted. Both checks lock the product row. The category rule is checked at
  publish time only: deleting a category still sets `category_id` NULL on published products. `price_amount >= 0`. Variant currency = shop currency
  (checked in the service, and stored per row so multi-currency stays possible later *(ADR-0005)*).
  Deleting a variant or product never deletes order history: order lines keep snapshots and use
  `ON DELETE SET NULL` foreign keys.
- *Not modelled yet:* product types, attributes, collections, channel listings.

### Inventory
- `warehouse(id, name, address…)`, seeded with one row.
- `stock(id, warehouse_id, variant_id, quantity int, quantity_allocated int, unique(warehouse_id, variant_id))`.
- `allocation(id, order_line_id, stock_id, quantity_allocated, unique(order_line_id, stock_id))`.
- **Invariants:** enforced by DB `CHECK` constraints:
  - `quantity >= 0`, `quantity_allocated >= 0`, `quantity_allocated <= quantity`.
  - `stock.quantity_allocated = SUM(allocation.quantity_allocated)` for that stock. This is
    maintained in the same transaction by the only two functions allowed to change allocations.
  - Available to sell = `quantity - quantity_allocated`.

  Reference: `saleor/warehouse/models.py` (`Stock`, `Allocation`) and
  `saleor/warehouse/management.py` (`allocate_stocks`, `deallocate_stock`, `decrease_stock`).
  Saleor also has `Reservation` for holding stock during checkout. We leave it out (§5.3).

### Checkout
- `checkout(id uuid v4 = the token, user_id null, email null, shipping_address jsonb null, billing_address jsonb null, shipping_method_id null, currency, created_at, updated_at, completed_order_id null)`.
- `checkout_line(id, checkout_id, variant_id, quantity, unique(checkout_id, variant_id))`.
- `shipping_method(id, name, price_amount, currency, is_active)`. This is a flat-rate list with no
  zones or countries yet. Saleor's reference is `saleor/shipping/models.py`.
- **Invariants:** `quantity > 0`. A checkout holds **no stored prices**: totals are always
  computed from current variant prices (§5.2). Once `completed_order_id` is set, the checkout is
  read-only. The id is a random v4 UUID and doubles as Saleor's checkout token (the global ID is
  `Checkout:<uuid>`, as Saleor's), so anyone holding it can use the checkout (PLAN M5 decision 4).

### Payments
- `payment_transaction(id, checkout_id null, order_id null, provider, name, psp_reference, currency, authorized_amount, charged_amount, refunded_amount, idempotency_key, created_at, modified_at)`; unique `(provider, idempotency_key)`.
- `payment_event(id, transaction_id, type, amount, currency, psp_reference, message, created_at)` is an
  append-only log (a trigger rejects UPDATE and DELETE).
- **Invariants:** amounts are ≥ 0, and `charged + refunded ≤ authorized + charged` (no refunding
  more than was charged). Events are never updated or deleted. A transaction belongs to a checkout
  *or* an order; completion moves it from one to the other.
  Modelled after Saleor's `TransactionItem`/`TransactionEvent` (`saleor/payment/models.py`), with
  far fewer states.

### Orders
- `order(id, number bigint unique, status, user_id null, user_email, billing_address jsonb, shipping_address jsonb, shipping_method_name, shipping_method_id null, shipping_price_amount, subtotal_amount, total_amount, currency, checkout_token unique null, created_at, updated_at)`.
  `user_email` and `billing_address` may be null only while the order is a `DRAFT` (CHECK
  `order_complete_unless_draft`); shipping (address, method, price) is optional, because the shop
  doesn't ship yet (owner, 2026-11-14): a draft-made order has none, a checkout's order still
  does. `shipping_method_id` is the method a draft re-reads its shipping price from (M13).
- `order_line(id, order_id, variant_id null, product_name, variant_name, product_sku, quantity, quantity_fulfilled, unit_price_amount, total_price_amount, currency, created_at)`; CHECKs `total = unit × quantity` and `total = subtotal + shipping` on the order; `number` is an identity column.
- `fulfillment(id, order_id, fulfillment_order, status, warehouse_id null, created_at)`, unique
  `(order_id, fulfillment_order)`, and `fulfillment_line(id, fulfillment_id, order_line_id,
  quantity > 0)`. One fulfillment per warehouse per `orderFulfill`; only `FULFILLED` exists.
- `order_event(id, order_id, type, user_id null, payload jsonb, created_at)` drives the timeline
  view in the dashboard, like Saleor's `OrderEvent`. It is append-only (a trigger rejects UPDATE and
  DELETE; only `user_id` may be cleared when a staff user is deleted; a draft's events are deleted
  with the draft, M13). Types: `PLACED`, `DRAFT_CREATED`, `ADDED_PRODUCTS`, `REMOVED_PRODUCTS`,
  `PLACED_FROM_DRAFT`, `FULFILLMENT_FULFILLED_ITEMS`, `CANCELED`, `ORDER_MARKED_AS_PAID`,
  `TRANSACTION_REFUND_REQUESTED`.
- **Status machine** (a subset of Saleor's `OrderStatus` in `saleor/order/__init__.py`):
  `UNFULFILLED → PARTIALLY_FULFILLED → FULFILLED`, with `UNFULFILLED → CANCELED` also allowed.
  Staff-made orders start as `DRAFT` (M13): editable, listed only by `draftOrders`, hidden from
  their customer, never fulfilled, canceled or paid; `draftOrderComplete` turns one into
  `UNFULFILLED`, `draftOrderDelete` removes it.
  Payment status is *derived* from transactions (`NOT_CHARGED | PARTIALLY_CHARGED | FULLY_CHARGED | REFUNDED`)
  and never stored as a second source of truth.
- **Invariants:** lines are snapshots (names, SKU, prices) and stay correct if the catalog changes.
  Totals are fixed at creation (for a draft: at completion). `0 ≤ quantity_fulfilled ≤ quantity`. A canceled order has no
  allocations. `checkout_token` is unique, which makes completion idempotent (§5.4).
- Addresses are copied into the order as JSON snapshots, never referenced by foreign key, so later
  edits to the customer's address book don't change past orders.

---

## 4. GraphQL and database responsibilities

**The GraphQL layer** handles:
- Transport, authentication context, authorization checks, input parsing (global ID decoding,
  money string → minor units via `@commerce/contracts`), and mapping to output types.
- The public contract. It follows Saleor's naming and shape where we implement the same concept:
  `products`, `product(id|slug)`, `productCreate`, `checkoutLinesAdd`, `checkoutComplete`,
  `orderFulfill`, and so on *(ADR-0010)*.
- Connections: `first/after/last/before`, `edges{node cursor}`, `pageInfo`, `totalCount`.
  Pagination is keyset-based: the cursor encodes `(sort value, id)`.
- Expected failures come back as data: `{ product, errors: [ProductError{ field, code, message }] }`.
  Unexpected failures are thrown and masked by Yoga (logged server-side with a request id).
- N+1 protection: per-request DataLoaders, added when the first nested list needs them (M2.2).
  Saleor's equivalent is `saleor/graphql/*/dataloaders`.

**Naming:** use Saleor's operation, type, field and enum names by default (`products`,
`productCreate`, `checkoutLinesAdd`, `checkoutComplete`, `ProductErrorCode`, …). Deviate only
when our name is clearer for our scope. Each deviation is recorded here so the mapping back to
Saleor stays obvious:

| Ours | Saleor | Reason |
|---|---|---|
| `tokenCreate` returns `user` and `errors` only, no `token`/`refreshToken`/`csrfToken` | `CreateToken.token`, `refreshToken`, `csrfToken` | The session token travels in an HttpOnly cookie (ADR-0006); returning it would expose it to JavaScript. Scripts read it from `Set-Cookie` and send it as `Authorization: Bearer`. |
| `logout` mutation | *(none: JWTs expire; `tokensDeactivateAll` revokes all)* | DB sessions can be ended individually; `logout` deletes the current one and clears the cookie. |
| `accountRegister` returns `requiresConfirmation` (always true) and `errors` only, and requires `redirectUrl`; `confirmAccount(email, token)` returns `user` and `errors`; confirmation tokens also hash `isConfirmed`; completion matches guest orders to confirmed accounts only | deprecated `user` (built from the input, no id), `accountErrors`; `channel`, `languageCode`, `metadata` inputs; confirmation optional by site settings (`allow_login_without_confirmation`); a confirmation token stays valid until it expires; completion matches any active account | One channel, confirmation always on (PLAN M8 decision 3). As Saleor, an existing email gets the same success and nothing changes or is sent, so accounts can't be enumerated. A link that works once, and orders that only go to a confirmed email, keep someone who registers another person's email from collecting their orders (decision 4). |
| `Product.isPublished`, `Product.publishedAt` | `Product.channelListings[].isPublished` / `publishedAt` | Single channel (ADR-0005): publication lives on the product, as in Saleor before channels. |
| `ProductVariant.price: Money!`, `Product.minimalVariantPrice: Money` | `ProductVariant.channelListings[].price`, `Product.pricing.priceRange` | Single channel and no taxes/discounts yet: one stored price per variant; the product's lowest variant price (Saleor 2.x's `minimalVariantPrice`) for lists and sorting. |
| `ProductCreateInput`/`ProductInput.isPublished`, `ProductVariantCreateInput`/`ProductVariantInput.price`; no `productType` | `productChannelListingUpdate`, `productVariantChannelListingUpdate`; `ProductCreateInput.productType!` | Single channel and no product types: publication and price are plain fields of the product and variant inputs. |
| `ProductErrorCode.PRODUCT_WITHOUT_VARIANTS` | *(none)* | Our invariant: a published product has at least one variant. |
| `ProductMediaCreateInput` without `mediaUrl`; `ProductMedia.type` always `IMAGE`, `oembedData` always `"{}"` | `mediaUrl` (external/oEmbed video) | Images only for now (ADR-0014); uploads go through `image: Upload`. |
| `ProductMedia.url` without `size` (or `0`) is the original's public URL | `size` defaults to 4096 (a thumbnail) | ADR-0014: the original is already a public object; no 4096 px copy is generated for it. |
| `productVariantStocks*`: negative quantity or quantity below allocated → `INVALID` payload error; unknown `variantId` → top-level node error; no `bulkStockErrors`/`stockErrors` fields | DB `IntegrityError` (500); `NOT_FOUND` payload error; deprecated error fields | Our stock CHECKs are reported as input errors; not-found IDs as our other variant mutations; deprecated fields left out (as M1.2.3). |
| `productVariantCreate(stocks)` reports stock errors on `stocks` before the variant is validated | stock duplicates and variant errors together | Stocks are validated (inventory) before the catalog create runs in the same transaction. |
| `shippingPriceCreate/Update/Delete` without `shippingZone`; `ShippingPriceInput.price` and `isActive`; `ShippingMethodType.price`/`isActive`; `shippingMethods` query (`MANAGE_SHIPPING`) | methods inside `shippingZones`, prices in `shippingMethodChannelListingUpdate` | Flat shipping list, single channel (PLAN M5 decision 1). |
| `Address.id`, `isDefaultShippingAddress`, `isDefaultBillingAddress` are nullable: set for an address-book row, `null` for a checkout or order address; no metadata; addresses validated for required fields and country only | `Address` is always a stored node (`id: ID!`); per-country rules from i18naddress | A checkout or order address is a JSON snapshot (§3) with no row behind it; no address-data dependency (PLAN M5 decision 3, M15.2). |
| Address book (M15.2): each `address` row belongs to one user (`user_id`); another user's, an unknown or a malformed address id is the same `NOT_FOUND` payload error; checkout completion stores the addresses only for the checkout's own logged-in owner, always (no `saveShippingAddress`/`saveBillingAddress`); no staff `address*` mutations | `User.addresses` many-to-many; another user's address is a permission error; `store_user_address` for the order's user, controlled by the checkout's save flags | Rows are never shared; ids of other users' addresses can't be probed; a guest checkout that only matched an account by email must not write into that account's address book. |
| `accountUpdate` takes `firstName`/`lastName` only; `passwordChange` ends every other session of the user (the current one stays) | `AccountInput` also has default addresses, `languageCode`, `metadata`; JWTs stay valid | Default addresses have their own mutations (M15.2b); one language and no metadata yet; a new password usually means the old one may be known (as M15.1). |
| `Order.token` (random, unique) and public `orderByToken(token: UUID!)`, which never returns a draft | `orderByToken` and `Order.token` are deprecated in Saleor 3.x, where the random order `id` is the guest's secret | Our order ids are time-ordered uuidv7 and not secrets (PLAN M7 decision 6), so a separate random token is the guest's way back to their order (M15.3). |
| `Collection.isPublished` / `publishedAt` and `CollectionInput.isPublished` set the publication on the collection itself; no `channelListings`, background image, SEO or manual product order | Saleor publishes a collection per channel (`collectionChannelListingUpdate`) and has `backgroundImage`, `seo` and `collectionReorderProducts` | One channel (ADR-0005), as products; the storefront needs none of the rest yet (M15.4). |
| `Page` without `pageType`, attributes or SEO fields; `PageCreateInput` has no `pageType`; `pages(filter: { search })` matches title and slug only | Saleor requires a page type (with attributes) for every page and searches the content too | Our pages are plain rich-text pages (About, Shipping); page types only matter with attributes, which the owner left out (M15.6). |
| Menu items nest at most 3 levels (0-2); `menuItemUpdate` without a link keeps the item's link | Saleor has no depth limit, and its update clears the link unless one is sent again | The storefront reads three levels; a rename should never drop a link (M15.6). |
| `Checkout.delivery.id` is the shipping method's `ShippingMethod` ID, which `checkoutDeliveryMethodUpdate` accepts; no `deliveryMethod`/`shippingMethod` (deprecated) | per-checkout `CheckoutDelivery` IDs | No per-checkout delivery rows; every active method applies to every checkout (no zones). |
| `transactionInitialize` with a built-in dummy gateway (`saleor.io.dummy-payment-app`, outcome from `data.event.type`); `action` open to every caller; an unknown checkout is a top-level error; a zero amount (explicit or nothing left to cover) is `INVALID` | gateways are apps; choosing `action` needs `HANDLE_PAYMENTS`; `NOT_FOUND` payload error; the app receives the amount | No apps yet (PLAN M5 decision 2); the dummy gateway is the only one. |
| `Checkout.authorizeStatus`/`chargeStatus`/`totalBalance` computed on read; `TransactionItem` without `order` (M5.4), `createdBy`, `paymentMethodDetails`, `reason`; pending/canceled amounts always 0, `actions` is `REFUND` while something charged is left (M6.4) | statuses stored on the checkout and refreshed by events | Like the totals, nothing derived is stored (§5.2); the dummy gateway has no pending states or follow-up actions yet. |
| `checkoutComplete` on a completed checkout returns its order; untracked variants are not allocated; `Order` reduced to number, status, email, addresses, shipping, totals, lines, `PLACED` events, transactions, `checkoutId`; `order(id)` needs `MANAGE_ORDERS` | the checkout is deleted and a retry finds the order by token; many more order fields and states | We keep the checkout (§5.4); M5.4 creates orders only — fulfillment, payment status and order actions are M6. |
| `orders(where:)` filters `ids` and `status` only; `search` matches the order number and customer email; `RANK`/`CREATION_DATE` sort as `NUMBER`/`CREATED_AT`; `OrderEvent.user` needs `MANAGE_ORDERS` | many more `OrderWhereInput` fields; full-text search; `OrderEvent.user` needs `MANAGE_STAFF` | The dashboard filters by status only (PLAN M6 decision 3); order staff see who acted in the history. |
| `order(id)` needs `MANAGE_ORDERS` or owning the order; `User.orders` needs `MANAGE_ORDERS` or being that user | `order(id)` returns any order to anyone holding its id; `User.orders` is documented as `MANAGE_STAFF`/`OWNER` (its code checks `MANAGE_ORDERS`) | Ids are not secrets here, so an order is shown only to its customer and order staff (PLAN M7 decision 6). |
| `checkoutCustomerAttach(id)` / `checkoutCustomerDetach(id)` act for the logged-in user only; refusing to detach another user's checkout names `OWNER`; `User.checkouts` lists open checkouts only and needs `MANAGE_CHECKOUTS` or being that user | `customerId` (attach someone else with `IMPERSONATE_USER`), deprecated `token`/`checkoutId`; detach refusal names `IMPERSONATE_USER`; `User.checkouts` has no check of its own and Saleor deletes completed checkouts | We have no apps or impersonation; we keep completed checkouts as the order's record (§5.4); staff who can see a user elsewhere (e.g. in an order's history) don't see their carts (M7.2). As in Saleor, a checkout's id stays the secret, also for a customer's checkout (PLAN M7 decision 7). |
| `customers(search, sortBy)` searches email and names (no `where`, no `RANK` sort); `user(id)` takes the id only; customer inputs are email, names and `isActive`; `customerUpdate` refuses staff accounts; `customerBulkDelete` errors carry the specific code (`field` = the refused id) | full-text search over a vector with addresses; `where` filters; `user(email:)`/`user(externalReference:)`; notes, metadata, addresses, customer types, attributes, `isConfirmed`, `redirectUrl`; `customerUpdate` edits any user; bulk errors lose their code | The dashboard searches and sorts only (PLAN M7 decision 3); no address book (decision 4) or emails (M8); a `MANAGE_USERS` holder must not deactivate or re-email a staff account (M7.3). |
| `Order.user` for the owner or `MANAGE_USERS`/`MANAGE_ORDERS`/`HANDLE_PAYMENTS`; `User.orders(where: { status })` only | also `HANDLE_TAXES`; `CustomerOrderWhereInput` has channel, dates, numbers… | We have no tax handling; the customer page needs only the status filter to count orders that aren't cancelled (M7.5). |
| The `payment_transaction` row keeps the gross charge and refunds in a separate column (`refunded ≤ charged`); the API shows Saleor's numbers (`TransactionItem.chargedAmount` and `Order.totalCharged` are charged − refunded) | a refund lowers the transaction's charged value | Keeps the DB invariant simple while the API matches Saleor (M6.4 aligned `TransactionItem.chargedAmount`). |
| `orderFulfill`: no `notifyCustomer`, `trackingNumber` or `allowStockToBeExceeded`; a canceled order is `INVALID`; a negative quantity is `INVALID_QUANTITY`; a line of another order is `NOT_FOUND`; an unknown warehouse is `NOT_FOUND`; untracked variants (or deleted ones) need no stock row | those inputs exist; Saleor fulfills canceled orders, sums negative entries, accepts any order's lines, reports a missing stock as `INSUFFICIENT_STOCK` | No emails yet (M8), no tracking or approval (PLAN M6 decision 2); the extra checks close holes that would otherwise reach a DB CHECK as a 500. |
| `orderMarkAsPaid` charges what the transactions leave uncovered (a manual transaction) and is `TRANSACTION_ERROR` when nothing is | refuses any order that has transactions; charges the whole total | Our orders always have a transaction (completion requires payment), so Saleor's rule would make the action useless (PLAN M6 decision 5). |
| `transactionRequestAction` supports `REFUND` only (`CHARGE`/`CANCEL` are `INVALID`), answered at once with `REFUND_REQUEST` + `REFUND_SUCCESS`; only an order's transactions; no refund reasons; `amount` is a `Decimal` | an app handles every action asynchronously; checkout transactions too; refund reasons and `PositiveDecimal` | One built-in dummy gateway (PLAN M6 decision 1); refunding a checkout's transaction would need the checkout's lock. |
| Draft orders (M13): `draftOrderCreate` takes no `lines` and no channel, vouchers, notes, metadata or `save*Address`; `draftOrderComplete` also requires `userEmail` (`REQUIRED`) but no shipping address or method (the shop doesn't ship yet); the line mutations edit drafts only (`NOT_EDITABLE`) and cap a line at 10,000 items (`INVALID_QUANTITY`); `orderFulfill`/`orderMarkAsPaid` refuse a draft (`INVALID`) | `lines` on create, channels and vouchers; a draft may have no customer; unconfirmed orders are editable too; no cap | Single channel, no vouchers; our orders need an email (the CHECK and the confirmation flow); the cap keeps line totals safe integers. |
| `Shop.countries` lists every known country code | the countries of the shop's shipping zones | We have no shipping zones (PLAN M5 decision 1). |
| `Shop.availableShippingMethods` takes no arguments and returns `[ShippingMethod!]!`: every active method | `availableShippingMethods(channel: String!, address: AddressInput)`, filtered by channel and shipping zone | One channel and no shipping zones (PLAN M5 decision 1): every active method applies to every address (the storefront's delivery strip, M17.4). |
| `tokenCreate` throttling takes the client IP from the socket, or (with `TRUST_PROXY=true`) the last `X-Forwarded-For` entry; `LOGIN_ATTEMPT_DELAYED`'s time is ISO 8601 | the first valid `X-Forwarded-For` entry, always; Python's datetime text | A client sets the first entry, so trusting it lets anyone pick a fresh IP per guess (PLAN M9.3). |
| `ProductCreateInput.price` creates the default variant and publishes the product when it has a category | variants are created separately | The owner's simpler product creation (PLAN M14). |
| `requestPasswordReset(email, redirectUrl)` without `channel`; `setPassword` returns `user` and `errors` (session cookie, no `token`/`refreshToken`/`csrfToken`), ends **all** the user's sessions, and refuses an inactive user with the same `INVALID` token error | `channel` argument; `SetPassword` extends `CreateToken`; existing JWTs stay valid; an inactive user's password is set, then the login fails `INACTIVE` | One channel (ADR-0005), cookie sessions (ADR-0006). A reset usually means someone else may know the password, so every old session ends (PLAN M15.1). |
| App tokens (`Authorization: Bearer`) may run only queries; a mutation is refused with `PermissionDenied` | apps may run mutations their permissions allow | A leaked read token can't change data; no app needs to write yet (ADR-0017, PLAN M20). |

**The database** handles:
- Invariants that must hold under concurrency: unique, foreign-key and `CHECK` constraints.
- Atomicity (transactions), plus row locks for contested rows (checkout, stock).
- Filtering, sorting and pagination. **The API never filters in memory.**

**Services** handle everything in between: business rules, multi-row consistency, and
orchestration across modules.

---

## 5. Request and mutation flows

### 5.1 A typical query: `products(first: 20, where: {...}, sortBy: {...})`

1. Yoga receives a POST and rejects it if the CSRF header is missing.
2. The context factory reads the session cookie (or bearer token), looks up the session, and loads
   `user` and `permissions` once.
3. The resolver checks the requirement: staff with `MANAGE_PRODUCTS` see unpublished products,
   while customers and anonymous callers see published ones only.
4. `catalog.queries.listProducts(db, { where, sort, page })` builds one SQL query (with
   `count(*)` only if `totalCount` was requested) and returns rows plus cursors.
5. Nested fields (`variants`, `category`, `stock`) resolve through DataLoaders: one batched query per
   field per request.

### 5.2 Checkout pricing (always computed, never stored)

`checkout.calculateTotals(tx, checkoutId)`:
`lines × current variant price → subtotal`; `+ shipping_method.price → total`. Tax is zero, and
the API still returns Saleor's `TaxedMoney { net, gross, tax }` with `net = gross` so the shape
won't need to change later.
Saleor caches computed prices with a `price_expiration` (`saleor/checkout/calculations.py`).
We skip that cache because computing fresh is cheap at our size and leaves no stale state to reason
about.

### 5.3 Availability while shopping

`checkoutLinesAdd` and `checkoutLinesUpdate` check `available ≥ requested` **advisorily** and
return an `INSUFFICIENT_STOCK` error, without reserving anything. The authoritative check happens at
completion, under a lock. Saleor's optional `Reservation` model is a deliberate extension point
(§12).

### 5.4 `checkoutComplete` — the consistency-critical flow

Reference: `saleor/checkout/complete_checkout.py` (deletes the checkout via `delete_checkouts`
and stores `Order.checkout_token`), `saleor/warehouse/management.py` (`allocate_stocks`) and
`saleor/warehouse/lock_objects.py` (the row-lock querysets).

```
BEGIN  (READ COMMITTED)
 1. SELECT checkout … WHERE id = $1 FOR UPDATE   (the id is the token)
      → if completed_order_id is set: COMMIT and return that order (idempotent retry)
 2. Validate: has lines, email, shipping address, active shipping method, billing address;
    SELECT variants (+ products) … ORDER BY id FOR KEY SHARE, every product published
 3. totals = calculateTotals(tx, checkout)          -- fresh prices
 4. payments.assertCovers(tx, checkout, totals)     -- authorized+charged ≥ total
 5. inventory: SELECT stock … WHERE variant_id = ANY($ids) ORDER BY id FOR UPDATE
      → for each line: available ≥ quantity, else rollback with INSUFFICIENT_STOCK
 6. orders.createFromCheckout(tx, snapshot)         -- order + lines + PLACED event; the order
                                                       belongs to the checkout's owner, else to
                                                       the active account with its email (M7.2)
 7. inventory.allocate(tx, orderLines)              -- insert allocations, bump quantity_allocated
 8. payments.moveToOrder(tx, checkoutId, orderId)
 9. UPDATE checkout SET completed_order_id = order.id
10. jobs.enqueue(tx, order-confirmation-email)     -- the email job commits with the order (M8.2)
COMMIT
```

- **Why `FOR UPDATE` on the checkout?** Two concurrent completes of the same cart (a double click,
  or a retry) are serialized. The second one sees `completed_order_id` and returns the same order.
- **Why lock stock rows in `id` order?** Two checkouts that share variants acquire locks in the
  same order, which prevents deadlocks. Locking before checking prevents overselling under READ
  COMMITTED.
- **Why not SERIALIZABLE?** It would also be correct, but it requires retry loops on serialization
  failures. Explicit locks make the contention visible in the code.
- **`CHECK (quantity_allocated <= quantity)`** is the final safety net: a bug can't oversell
  silently, because the transaction fails instead.
- We keep the completed checkout row (rather than deleting it like Saleor) for traceability. Old
  ones can be cleaned up later.
- **The payment ordering problem:** money must be authorized *before* completion. With the dummy
  provider (M5.3), authorization is instant. With a real PSP (an optional later milestone), you
  authorize first and then complete. If completion fails after authorization, the authorization is
  voided or left to expire. This is the same model as Saleor's transaction flow.

### 5.5 Order lifecycle mutations

- `orderFulfill(lines)`: lock the order's allocations and stocks, then decrease
  `stock.quantity` and `quantity_allocated`, and delete or shrink the allocations
  (`saleor/warehouse/management.py: decrease_stock`). Increase `quantity_fulfilled`, insert a
  fulfillment and its lines, recompute the status, and append an event.
- `orderCancel`: deallocate everything, set `CANCELED`, append an event. Refunds are a separate
  payment action.
- `orderMarkAsPaid`: a manual transaction charged with the uncovered amount, plus an order event.
- `transactionRequestAction(REFUND)`: `REFUND_REQUEST` and `REFUND_SUCCESS` payment events, the
  refunded amount raised, plus an order event.
- **Lock order** for all of them: the order (`FOR UPDATE`) → its transactions (by id) → stock rows
  (by id). Order actions never lock variants or checkouts, so they can't deadlock with completion
  (checkout → variants → stocks) or stock writes (product → variant → stocks); races are tested
  with real parallel transactions (`orders/lifecycle.test.ts`).

---

### 5.6 Background jobs and email (M8, ADR-0009)

- A module that needs work done later calls `enqueue(tx, queue, data)` **inside its own
  transaction**. pg-boss inserts the job through that transaction (its Drizzle adapter), so the job
  table is the outbox: the job exists exactly when the change commits.
- The worker (`pnpm --filter @commerce/api worker`, a separate process) claims jobs with
  `SKIP LOCKED`, runs the handler, and retries a failed one with exponential backoff (5 tries from
  30 s). After the last try the job stays `failed` in `pgboss.job` for inspection.
- Delivery is at least once: a worker that dies after sending an email but before pg-boss records
  the job sends it again. A job is added once because the change that adds it happens once.
- pg-boss creates and upgrades its own `pgboss` schema on start (not a drizzle migration). The API
  starts it lazily on the first job, without maintenance; the worker runs maintenance.
- Email goes through nodemailer over SMTP (`EMAIL_URL`, `DEFAULT_FROM_EMAIL`); in dev, Mailpit.

## 6. Money, inventory, checkout and order consistency (summary)

| Concern | Mechanism |
|---|---|
| Exact money | safe-integer minor units + currency on every value and row; MNT exponent 0 *(ADR-0013)*; shared `Money` contract *(ADR-0012)*; mismatch and overflow throw |
| Price changes after add-to-cart | checkout prices computed live; order snapshots prices at completion |
| Overselling | stock row locks at completion + `CHECK (allocated ≤ quantity)` |
| Double submit | checkout row lock + `completed_order_id` + unique `order.checkout_token` |
| Partial writes | one transaction across modules (explicit `tx` parameter) |
| Deadlocks | deterministic lock order (checkout → variants (key share) → stocks, by id) |
| History integrity | order lines/addresses are snapshots; FKs to catalog use `SET NULL` |
| Payment truth | append-only `payment_event`; order payment status derived, not stored |

Tests for the rows above that involve concurrency run real parallel transactions against
PostgreSQL (M5.4).

---

## 7. Authentication

- `tokenCreate(email, password)` (Saleor's name, decided in M1) verifies the password with
  argon2id, creates a session row, and sets the cookie *(ADR-0006)*. Unknown email, no password and
  wrong password give the same `INVALID_CREDENTIALS` after the same argon2id work; `INACTIVE` is
  reported only with the right password, as in Saleor.
- `logout` deletes the session row. `me` returns the current user and permissions.
- **Customers** register with `accountRegister` (M7.1, M8.3): an active but unconfirmed, non-staff
  user with an argon2id password, created with `ON CONFLICT DO NOTHING` so a taken email answers
  like a free one. In the same transaction a job emails a link to the client's `redirectUrl` (on an
  `ALLOWED_CLIENT_HOSTS` host) with the email and a token. `confirmAccount(email, token)` confirms
  the account and, in one transaction, the orders module links the guest orders placed with that
  email (Saleor's `match_orders_with_new_user`). `tokenCreate` refuses an unconfirmed account with
  `ACCOUNT_NOT_CONFIRMED` (after the password check). Checkout completion gives a guest order only
  to a confirmed account. `user.is_staff` tells staff and customers apart (no session `kind`
  column, PLAN M7 decision 5), and the dashboard refuses non-staff users.
- **Account tokens** are Saleor's (Django's) stateless HMAC: a base-36 timestamp and an HMAC of the
  user's id, email, password hash, last login and confirmation state, salted per purpose and keyed
  with `SECRET_KEY`; valid 3 days. Any change to that state spends the token; nothing is stored.
- Sessions expire after a sliding 14 days of inactivity (`last_seen_at`), and `expires_at` puts a
  hard cap on total lifetime.
- **CSRF:** `SameSite=Lax` cookie plus a required custom header (Yoga's `useCSRFPrevention`).
- **Brute force:** constant-time comparison, a uniform error message, and Saleor's login throttling
  (PLAN M9.3): each attempt blocks the client IP for 1 s, failures raise the block exponentially
  (per IP every 10 failures, per IP + account every failure, at most 1 h), a correct password clears
  it; counters live in the `rate_limit` table (`rateLimit` module).
- Password reset and the set-password invite are not built yet (PLAN M8 decision 1).
- **Apps** (ADR-0017, PLAN M20): Saleor's local apps for programs such as the owner assistant. An
  `app` holds permissions; its `app_token`s are stored as SHA-256 hashes with `token_last_4`, sent
  as `Authorization: Bearer`, and shown once at creation. A Bearer token is looked up as a session
  first, then as an app token; an active app becomes `ctx.app` (`ctx.user` stays `null`) and
  `permissions()` returns the app's permissions. App requests may run only queries.

## 8. Staff permissions

A closed enum adapted from Saleor's `saleor/permission/enums.py`, limited to what we build:

`MANAGE_PRODUCTS`, `MANAGE_ORDERS`, `MANAGE_CHECKOUTS`, `MANAGE_USERS` (customers),
`MANAGE_STAFF`, `MANAGE_SETTINGS`, `MANAGE_SHIPPING`, `HANDLE_PAYMENTS` (transaction actions such
as refunds, added in M6.4), `MANAGE_APPS` (apps and app tokens, M20; staff only, never granted to an app).

(Saleor also has `MANAGE_PRODUCT_TYPES_AND_ATTRIBUTES`, `MANAGE_CHANNELS`, `MANAGE_DISCOUNTS`,
`MANAGE_GIFT_CARD`, `MANAGE_APPS`, and others. Each one is added together with its feature.)

- Effective permissions = the union over the user's groups. Superusers have all of them.
- An app's permissions are its own list (ADR-0017). `requirePermission` and `hasPermission(ctx,
  code)` accept a staff user or an app; nothing else reads `ctx.user?.isStaff` to decide access.
  Creating an app or a token needs `MANAGE_APPS` and only grants permissions the staff user holds.
- Every mutation and staff-only field declares its required permission next to its resolver, using
  a plain `requirePermission(ctx, 'MANAGE_PRODUCTS')` call. This is deliberately not a Pothos auth
  plugin, so the check stays visible in each resolver.
- Customer-owned resources (their checkout or orders) are checked by ownership next to the
  permission check: `order(id)` and `User.orders` accept the owner or `MANAGE_ORDERS` (M7.1);
  `Order.events` stays `MANAGE_ORDERS` only, as in Saleor.
- The dashboard mirrors these permissions only for UX: it hides sidebar items and shows a
  permission-denied page. The server is the single authority.

---

## 9. Dashboard architecture

### 9.1 Shell & visual language
- Built on Macaw UI (`@saleor/macaw-ui` 3.x), using its `ThemeProvider` and design tokens (`vars`)
  with light and dark themes *(ADR-0007)*.
- Saleor's own layout: an app shell with the **Sidebar** reproduced from
  `../saleor-dashboard/src/components/Sidebar/` (`Sidebar.tsx`, `SidebarContext.tsx`,
  `useSidebarCollapseToggle.ts`, `menu/Menu.tsx`, `menu/RailItem.tsx`, `menu/ItemGroup.tsx`,
  `menu/SingleItem.tsx`, `user/Controls.tsx`, `SidebarDrawer.tsx` for mobile). This covers expanded,
  collapsed (rail), hover/active and keyboard behavior. Copied code keeps the BSD notice.
- List and detail page layouts follow `../saleor-dashboard/src/components/Layouts/List` and
  `Layouts/Detail`.

### 9.2 Section structure (Saleor convention)
```
src/products/
  urls.ts                 path builders + typed URL query params     (ref: src/products/urls.ts)
  queries.ts, mutations.ts GraphQL documents (codegen → typed hooks)
  views/ProductList.tsx   container: reads URL state, runs query, wires handlers
  components/ProductListPage/  presentational: props in, callbacks out
  components/ProductListDatagrid/  grid columns + cell mapping       (ref: src/products/components/ProductListDatagrid)
```
Views own data and navigation. Page components own layout and stay pure, which makes them
Storybook- and test-friendly.

### 9.3 Lists: five separate concerns

```
 URL (source of truth) ──parse──▶ ListState { query, sort, filters, pagination }
        ▲                                │
        │ navigate (replace)             ├──buildVariables()──▶ GraphQL variables {where, search, sortBy, first, after}
        │                                │                            │
  Filter UI (Macaw popover) ─────────────┘                            ▼
                                                    API: where-input → SQL (catalog/queries.ts)
  Grid (Glide) ◀── rows + column defs ◀── query result
```

1. **URL/list state**: `useListUrlState()` parses `location.search` into a typed `ListState` and
   writes changes back with `navigate(replace)`. A URL fully reproduces a view, so it works with
   reload, sharing and the back button. Reference: `src/products/urls.ts` (`ProductListUrlQueryParams`),
   `src/hooks/useListSettings.ts` (rows per page, kept in localStorage, not the URL).
2. **Filter UI**: Macaw components that edit a `FilterState` value (a list of
   `{ field, condition, value }` rows) and know nothing about GraphQL. This is adapted from the
   UI part of `src/components/ConditionalFilter/UI/` and `FiltersArea.tsx`. We do **not** copy
   ConditionalFilter's whole provider/token/API stack. Its own `IMPLEMENTATION_GUIDE.md` lists
   pitfalls that come from that complexity.
3. **Variables builder**: a pure function `buildProductListVariables(listState) → variables`,
   unit-tested. In Saleor this role is played by
   `src/components/ConditionalFilter/FiltersQueryBuilder/` and `queryVariables.ts`.
4. **Server-side filtering**: a typed `ProductWhereInput` (Saleor's newer `where` API shape: per
   field `{ eq | oneOf | range }`). The catalog module maps each field explicitly to a Drizzle
   condition, with no generic filter engine. Search is a separate `search: String` argument (ILIKE on
   name and SKU at first, backed by a `pg_trgm` index).
5. **Grid rendering**: a `Datagrid` wrapper around Glide that is adapted from
   `src/components/Datagrid/Datagrid.tsx`. It takes column definitions and a row accessor, and emits
   row-click, column-resize and column-picker events. It knows **nothing** about filters, URLs or
   GraphQL. Column visibility and widths persist in localStorage, mirroring
   `src/components/Datagrid/persistance/`.

Pagination uses `src/components/TablePagination/` (cursor prev/next and rows-per-page), and its
state lives in the URL (`before`/`after`).

### 9.4 Forms, validation, dirty state, save bar
- react-hook-form holds form state, with a zod schema for client-side validation. Server
  `errors[]` map onto fields by `field` name (Saleor: `src/utils/errors/`).
- **Savebar**: adapted from `src/components/Savebar/`. It appears when the form is dirty and shows
  Saleor's `ConfirmButton` states (default → loading → success/error).
- **Leave guard**: adapted from `src/components/Form/ExitFormDialog*.tsx` and `useBeforeUnload.ts`.
  Navigating away with unsaved changes opens a confirmation dialog.
- After a successful save, the form resets to the server's returned entity, so the form is
  non-dirty and holds the canonical values.

### 9.5 States
- **Loading**: skeletons in cards, plus Glide's built-in loading rows (Saleor:
  `.claude/skills/saleor-dashboard-loading/` guidance, `Skeleton` from Macaw).
- **Empty**: a list-specific empty state that distinguishes "no data yet" from "no results for
  these filters" and offers a "clear filters" action in the second case.
- **Error**: a query error shows an inline error card with retry. Mutation errors appear inline on
  fields, with a notification toast for non-field errors (Saleor: `src/hooks/useNotifier`).
- **Permission**: routes are wrapped in a `SectionRoute`-like guard
  (`src/auth/components/SectionRoute.tsx`) that shows a not-allowed page. Sidebar items are
  filtered by permission.

---

## 10. Storefront architecture

`apps/storefront`, PLAN M4; approved by the owner on 2026-11-24. Reasons are in ADR-0015 (architecture, amended 2026-11-24) and
ADR-0008 (UI adapted from Paper under FSL). Paper (`../saleor-storefront`) is the reference for
every screen and for its architecture rules (`skills/saleor-paper-storefront/rules/*.md`); where
this section differs, it says so in §10.18.

### 10.1 Principles

1. **The API is the only source of truth.** The storefront stores nothing except two HttpOnly
   cookies (session token, checkout token). Prices, stock, totals and order state always come from
   the API; the browser never sends a price, an amount or a gateway outcome.
2. **Backend for frontend.** Only the Next.js server talks to the API. There is no GraphQL client,
   API URL or token in the browser bundle.
3. **Server Components by default.** `"use client"` only for state, effects, event handlers or
   browser APIs. Every write is a Server Action.
4. **Cached browse, live commerce.** Catalog pages are prerendered shells with cached data; cart,
   checkout, account and anything that reads a cookie are dynamic islands that are never shared.
5. **Fail closed, fail visibly.** An API failure is never cached and never shown as "not found";
   every expected error has a translated message; every unexpected one is logged with its request id.
6. **One image, any environment.** No `NEXT_PUBLIC_*` variables: all configuration is read at
   runtime on the server, so the same Docker image runs locally, in CI and in production.

### 10.2 Topology and request path

```
 shopper ──HTTPS──▶ Caddy (dino-craft.lol) ──▶ storefront:3000 (Next.js, standalone)
                     sets X-Forwarded-For            │ server-only fetch, internal network
                                                     ▼
 staff ───HTTPS──▶ Caddy (admin.dino-craft.lol) ──▶ api:4000 ──▶ Postgres
 images ─────────────────────────────────────────▶ S3 media bucket (thumbnails, direct)
```

- The storefront calls the API at `API_URL` (`http://api:4000` in Compose), never through the
  public edge. The API port is not published outside the Docker network.
- **Client IP** (login throttling, ARCHITECTURE §7): Caddy replaces any client-sent
  `X-Forwarded-For` with the shopper's address. With `TRUST_PROXY=true`, the storefront takes the
  last entry of that header (`src/lib/client-ip.ts`, the same rule as the API's `clientIp.ts`) and
  sends it to the API as `X-Forwarded-For: <ip>`; the API (`TRUST_PROXY=true`) reads that last
  entry. Without it every shopper would share the storefront's address, and one attacker could lock
  everyone out of login. A test pins the parsing; M4.7 proves two forwarded addresses are
  throttled separately.
- Every API request carries `x-graphql-yoga-csrf: 1` (the API's CSRF plugin), `content-type:
  application/json` and a fresh `x-request-id`, which the API echoes into its logs.

### 10.3 Code layout and boundaries

Mirrors Paper's folders so an adapted file sits where its source sits.

```
apps/storefront/
  messages/mn.json               UI strings (next-intl, one locale)
  codegen.ts                     client preset, documentMode "string" → src/gql/ (generated, committed)
  next.config.ts                 cacheComponents, cacheLife profiles, standalone output, root .env
  src/
    proxy.ts                     security headers (Next 16's middleware)
    instrumentation.ts           validates env at boot; onRequestError → log
    app/
      layout.tsx                 <html lang="mn">, fonts, NextIntlClientProvider
      (main)/…                   browse, cart, auth, account: header + footer chrome
      (checkout)/…               checkout and order pages: minimal chrome (Paper's checkout surface)
      not-found.tsx              unmatched URLs: the 404 inside the browse chrome
      api/health/route.ts        liveness for the container health check
      robots.ts, sitemap.ts, global-error.tsx
    graphql/*.graphql            every document the storefront sends
    gql/                         generated types and TypedDocumentStrings (never edit)
    lib/
      api/                       the data kernel (§10.5); nothing else sends a request to the API
      catalog/ content/          cached loaders + view mappers (products, listings, menus, pages, shop)
      auth/ cart/ account/       session and cart cookies, loaders, Server Actions
      env.ts client-ip.ts format.ts log.ts seo.ts safe-redirect.ts
    checkout/                    step flow, Server Actions, payment provider registry, step sections
    ui/atoms/ ui/components/{ui,shared,nav,plp,pdp,cart,auth,account}   presentational (Paper)
    i18n/{config,request}.ts
    styles/brand.css             Paper's design tokens
```

Rules (Biome `noRestrictedImports` where it can express them, review otherwise):

- `src/lib/api/**` starts with `import "server-only"`; only `src/lib/**` and `src/checkout/**`
  server modules import it. `src/ui/**` and `src/components/**` never import `@/lib/api`, `@/gql`
  or a Server Action module directly; pages pass view data and actions in as props.
- UI components receive **view models** (`ProductCardView`, `ProductView`, `CartView`,
  `OrderView`…) defined in `src/lib/*/types.ts`, never generated GraphQL types. Mappers in
  `src/lib/**` are the one place API `Money { amount: Float }` becomes a `@commerce/contracts`
  `Money` (`parseDecimal`), so no component does money math.
- Files adapted from Paper carry the ADR-0008 header; files that are ours carry none.

### 10.4 Routes

The storefront is in Mongolian only (owner, 2026-11-24), so URLs have no locale segment.
Rendering: **S** = prerendered shell whose data islands render per request from the shared cache
(§10.7), **S+I** = the same plus islands that read `searchParams`, **D** = dynamic (cookies or
per-request data), `noindex` where marked.

| URL | Data | Rendering |
|---|---|---|
| `/` | featured collection (`featured-products`), top-level categories | S |
| `/products`, `/categories/[slug]`, `/collections/[slug]` | listing (§10.7) | S+I (grid reads `searchParams`) |
| `/categories` | category tree (the phone category screen, M17.3) | S |
| `/products/[slug]` | product, its category ancestors | S+I (variant from `?variant=`) |
| `/pages/[slug]` | page (EditorJS) | S |
| `/search?q=` | `products(search:)` | D, noindex |
| `/cart` | checkout by cookie | D, noindex |
| `/login`, `/signup`, `/reset-password`, `/set-password`, `/confirm-account` | none / Server Actions | S (forms are client islands), noindex |
| `/account`, `/account/orders`, `/account/orders/[id]`, `/account/addresses`, `/account/settings` | `me`, `order(id)` (OWNER) | D behind the account auth gate, noindex |
| `/checkout?step=contact\|shipping\|payment` | checkout by cookie, `me`, `shop.countries` | D, noindex |
| `/order/[token]` | `orderByToken` | D, noindex |
| `/checkout/return` | route handler: `transactionProcess`, `checkoutComplete` (ADR-0016) | D, redirect only |
| `/checkout/pending` | none (meta refresh to `/checkout/return`) | S, noindex |

Header and footer (the category tree for the nav, the `footer` menu, shop name) are cached; the user menu and the cart
button are dynamic islands inside them. Every route has a `loading` state sized like its content, and
`not-found.tsx` (unmatched URLs and `notFound()`) and `error.tsx` are in Mongolian.

### 10.5 Data kernel (`src/lib/api/`)

Every API call goes through one of three functions. Paper has the same kernel
(`src/lib/saleor/access.ts`); we drop its operation registry and app token, which we don't have.

| Function | Use | Sends session | Cached | On failure |
|---|---|---|---|---|
| `cachedQuery(doc, { variables, tags })` | catalog, menus, pages, shop: only inside a `"use cache"` function | never | shared, `catalog` profile | **throws** `ApiError` (transport, HTTP, or any GraphQL `errors`, even with partial data) so Next never caches an outage or a false 404. A missing entity without errors is `null`. |
| `sessionQuery(doc, { variables })` | `me`, cart, checkout, orders, search, order by token; render code only (it awaits `connection()`, so it never runs in a prerender pass) | when present | per request only (React `cache`) | returns `{ ok: false, error }` |
| `mutate(doc, { variables })` | Server Actions only | when present | never | returns `{ ok: false, error }` |

- **Transport** (`client.ts`): `POST ${API_URL}/graphql`, timeout 8 s (`AbortSignal.timeout`), one
  retry for queries only on a network error or 502/503/504; mutations are never retried
  (idempotency is handled per flow, §10.9). Adds the client IP for `sessionQuery` and `mutate`.
- **Results**: `ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError }` with
  `error.kind: "network" | "timeout" | "http" | "graphql"`. Mutation payload errors
  (`errors: [{ field, code, message }]`, Saleor's shape) are domain results, not `ApiError`s: each
  action maps their `code` to a translated message (`src/lib/api/errors.ts`).
- **Login only** needs the API's response headers (the `Set-Cookie` with the token): a
  `mutateWithResponse` used by `src/lib/auth/` alone.
- Every failure is logged once in the kernel with the operation name, duration, request id and
  error kind; never with variables (they can hold passwords and addresses).

### 10.6 GraphQL documents and codegen

- Documents live in `src/graphql/*.graphql`, one file per area (`catalog`, `content`, `cart`,
  `checkout`, `auth`, `account`), with fragments for the card, product, cart and order shapes.
- `pnpm codegen` runs graphql-codegen's client preset (`documentMode: "string"`, enums as string
  unions, type imports, no fragment masking) against `apps/api/schema.graphql` into `src/gql/`.
  Generated files are committed and checked for drift in CI, like the dashboard's.
- Codegen validates every document against the schema, so an API change that breaks the storefront
  fails `pnpm codegen` in CI, not in production.

### 10.7 Caching and rendering

- `cacheComponents: true` (Partial Prerendering). Pages are synchronous shells; anything that
  reads `cookies()`, `headers()` or `searchParams` lives in its own `<Suspense>` island with a
  sized skeleton (Paper's `data-caching.md` page-boundary model). `"use cache"` functions never
  read request data: they take explicit, normalized arguments.
- **No API call at build time** (lead, 2026-11-24, M4.1b). CI and the deploy workflow build the
  image without an API, and data baked in at build would tie an image to one database. So every
  public loader is `await connection()` followed by its `"use cache"` inner function: the page's
  shell is prerendered, its data islands render per request, and the data comes from the shared
  cache (one API call per entity per revalidation, not per request). Paper instead fetches during
  the build against a live Saleor.
- **Profile** (`next.config.ts` `cacheLife`): `catalog` = stale 60 s, revalidate 120 s, expire
  1 day (ADR-0015). Staff edits appear within about two minutes.
- **Tags** (one builder in `src/lib/api/cache.ts`): `products`, `product:<slug>`,
  `category:<slug>`, `categories` (the tree), `collection:<slug>`, `page:<slug>`, `menu:<slug>`,
  `shop`, `shipping` (the home's delivery price). Nothing revalidates them yet; they are there so on-demand revalidation (later) is a
  route, not a refactor.
- **Listings**: `searchParams` are parsed and normalized in the island (unknown sort → default,
  prices → non-negative integers, cursor kept as is), then passed to a cached loader. Page size 24.
  Sort options: newest, price ascending/descending, name. Filters: category, collection, price range.
- **Search** is `sessionQuery` (uncached): arbitrary text would fill the cache.
- Stock and prices on cached pages can lag by two minutes; the cart and checkout always read live,
  and the API rejects what is no longer possible (`INSUFFICIENT_STOCK`).
- The cache is Next's in-process LRU (one instance, §10.15). More instances need a shared cache
  handler first.

### 10.8 Sessions and authentication

**Cookies** (`src/lib/auth/cookies.ts`, `src/lib/cart/cookies.ts`), both `HttpOnly; SameSite=Lax;
Path=/`, `Secure` whenever `STOREFRONT_URL` is https, and then named with the `__Host-` prefix so a
sibling subdomain can't plant them:

| Cookie | Value | Lifetime |
|---|---|---|
| `__Host-session` (`session` on http dev) | the API session token | the API cookie's `Expires` |
| `__Host-checkout` (`checkout` on http dev) | the checkout token (UUID) | 30 days, renewed on each cart write |

**Flows** (all Server Actions in `src/lib/auth/actions.ts`; Next checks each action's `Origin`
against the host, which is our CSRF protection):

- **Login**: validate input → `tokenCreate` with the client IP → read the token and `Expires` from
  the API's `Set-Cookie: session=…` (a unit test pins the format against the API's `sessionCookie()`)
  → **if the user is staff, call `logout` with that token and refuse** (the storefront never holds
  staff credentials) → set the session cookie → merge the cart (below) → redirect to the validated
  `next` path.
- **Cart merge at login**: a non-empty guest checkout in the cookie is attached to the customer
  (`checkoutCustomerAttach`); otherwise the customer's newest checkout (`me.checkouts(first: 1)`)
  becomes the cookie's checkout. A checkout that can't be attached is dropped.
- **Logout**: `logout` mutation, then clear both cookies (the cart stays on the account for the next
  login, and the next person on a shared device starts empty). Hard navigation to home.
- **Register** → `accountRegister` with `redirectUrl = STOREFRONT_URL/confirm-account`;
  **reset** → `requestPasswordReset` with `STOREFRONT_URL/set-password`. Uniform success messages
  (the API does not reveal whether an email exists).
  `confirm-account` and `set-password` read `email` and `token` from the link and call
  `confirmAccount` / `setPassword`; a successful `setPassword` signs the customer in.
- **Who is signed in**: `getCurrentUser()` (React `cache`, `sessionQuery` `me`) returns
  `guest | authenticated | unavailable`. `unavailable` (API down) never shows "Sign in" as if the
  user were logged out. A cookie whose session the API no longer knows reads as `guest`; the next
  action that notices clears it.
- **Redirect safety** (`src/lib/safe-redirect.ts`, Paper's `data-redirect-security.md`): `next`
  must be a relative path that starts with a single `/`; `//…`, `/\…`, schemes and anything else
  fall back to the account page. URLs sent to the API are built only from `STOREFRONT_URL`, never
  from `Host`, `Origin` or `X-Forwarded-*`.
- The account area uses Paper's layout-shell gate: `account/layout.tsx` → Suspense →
  `AccountShell` reads the user once; a guest sees the inline login form.

### 10.9 Cart and checkout

- **Cart actions** (`src/lib/cart/actions.ts`): `addToCart(variantId, quantity)`,
  `updateLine(lineId, quantity)`, `removeLine(lineId)`. The first add creates the checkout
  (`checkoutCreate`; the API makes a signed-in customer its owner) and sets the cookie. A cookie
  whose checkout is missing or already completed is replaced. Each action ends with `refresh()` so
  the header count and drawer re-render; the drawer opens after an add (Paper). Quantity changes
  are optimistic (`useOptimistic`) and roll back on an API error.
- **One route, three steps**: `/checkout?step=`. `src/checkout/flow.ts` (pure, unit-tested) gives
  the furthest step the checkout allows: **contact** until it has an email; **shipping** until it
  has a shipping address and, when `isShippingRequired`, a delivery method; then **payment**. A
  requested step beyond that is clamped back. Step changes keep the cart in place (Paper's shallow
  `updateCheckoutQuery`).
- **Contact**: a signed-in customer's email is used as is; a guest gives an email
  (`checkoutEmailUpdate`) or signs in (login returns to `/checkout`).
- **Shipping**: customers pick a saved address or enter one; the form is ordered for Mongolia
  (country MN preselected from `shop.countries`; aimag or capital → `countryArea`, sum or district →
  `city`, bag or khoroo → `cityArea`, street, building and apartment → `streetAddress1`, phone).
  The same `cleanAddress` rules as the API (`@commerce/contracts`) run in the browser for instant
  errors; the API stays authoritative. Then `checkoutShippingAddressUpdate` and
  `checkoutDeliveryMethodUpdate`.
- **Payment**: billing address ("same as shipping" by default, `checkoutBillingAddressUpdate`) and
  a payment method from the **provider registry** (`src/checkout/payment/providers.ts`): `{ id,
  gatewayId, label, Component }`, with one entry, `dummy` (`saleor.io.dummy-payment-app`), enabled by
  `PAYMENT_PROVIDERS`. While `dummy` is enabled, the payment step shows a "test payment, no money is
  taken" notice.
- **Real gateways (ADR-0016, M16, replaces the next bullet's synchronous flow for them):**
  `placeOrder` calls `transactionInitialize` and redirects the shopper to the returned
  `data.url` (Wire's hosted page). The API completes the checkout into an order itself when the
  payment succeeds (webhook, re-checked with Wire, or the reconciliation job), so the order exists
  even if the shopper never returns. Wire sends the shopper back to `/checkout/return`, a route
  handler (no page, no parameters: it reads the checkout cookie): it asks the API to read the
  payment at Wire now (Saleor's `transactionProcess`), then redirects (303) to `/order/{token}`
  once the order exists (`checkoutComplete` answers with it, idempotently), to `/checkout/pending`
  while Wire hasn't confirmed (a `noindex` page that asks again every 4 s by meta refresh, no
  JavaScript), or back to the payment step with a notice when the payment expired or the paid
  checkout couldn't become an order (the API refunds it). `placeOrder` follows `data.url` only to
  the provider's own host (`pay.wire.mn` in production). The dummy gateway keeps the synchronous
  flow below and is off in production unless `ALLOW_DUMMY_PAYMENTS=true` (a demo).
- **Place order** (`placeOrder` action): read the checkout live → if it is not yet fully paid,
  `transactionInitialize` with `idempotencyKey` = the attempt id rendered into the form (a
  double-submit or retry reuses it, and the API returns the first result) and gateway data built on
  the server → `checkoutComplete` (idempotent in the API) → clear the checkout cookie → redirect to
  `/order/{order.token}`. `INSUFFICIENT_STOCK` and price changes are shown on the payment
  step with a link back to the cart (§13).
- **Order page** `/order/[token]`: `orderByToken`, uncached and `noindex`; the random token is the
  credential (ARCHITECTURE §4, M15.3). Paper's order-confirmation view.

### 10.10 Account

Overview (welcome, default address, recent orders), orders list (`me.orders`, cursor pages),
order detail at `/account/orders/[id]` through `order(id)` with the OWNER permission (our
`CustomerOrderWhereInput` has no number filter), addresses (`accountAddressCreate/Update/Delete`,
`accountSetDefaultAddress`), settings (`accountUpdate` for names, `passwordChange`). The order
timeline is derived from the order's dates, fulfillments and status, not from staff-only events.
Mutations end with `refresh()`.

### 10.11 Language, strings and formatting

- **Mongolian only** (owner, 2026-11-24; replaces the `mn`/`en` URLs of 2026-11-19): no locale
  segment, no language switcher, `<html lang="mn">`. next-intl 4 runs without i18n routing:
  `src/i18n/config.ts` (`LOCALE = "mn"`, `TIME_ZONE = "Asia/Ulaanbaatar"`) and `request.ts`. Links
  are plain `next/link`.
- Every UI string is a key in `messages/mn.json`, namespaced by area; no component has hard-coded
  text, so another language could be added later without touching components. Keys are
  type-checked against `mn.json`. M4.9 is the owner's review of the Mongolian copy.
- Catalog content (names, descriptions, pages, menus) is shown as entered; the API has no
  translations.
- `src/lib/format.ts`: `formatMoney(money)` with `Intl.NumberFormat("mn-MN")` (`currencyDisplay:
  "narrowSymbol"`, so ₮, currency digits from `CURRENCIES`), rebuilt as the number then the symbol
  with no space, "5,000₮" (mockup A, owner 2026-12-09, M17.5a); dates with
  time zone `Asia/Ulaanbaatar`. Nowhere else formats. Formatting runs on the server only; client
  components get formatted strings, so a browser's ICU data can't cause a hydration mismatch.

### 10.12 UI system

- Paper's tokens (`src/styles/brand.css`, Tailwind config, `globals.css`) and primitives
  (`src/ui/components/ui/*`), adapted file by file with the FSL header. Since M17.2 (2026-12-09)
  new primitives are shadcn/ui on Radix in shadcn's standard `src/components/ui/`, and they
  replace Paper's one by one (ADR-0008). Components use tokens (`bg-background`,
  `text-foreground`), never hard-coded colors (Paper's rule).
- **Fonts**: Onest (direction A, M17.2c, 2026-12-09) through `next/font/google`: downloaded at build
  time and self-hosted, no runtime Google requests. Subsets latin, latin-ext (₮ U+20AE),
  cyrillic and cyrillic-ext (Mongolian Ө ө Ү ү). Replaced Paper's Geist.
  Headings use a 29 KB subset of Roboto Flex (OFL) from `src/styles/fonts/`: it has Ө and Ү but no
  ₮, so prices stay in Onest.
- **Look and brand** (2026-12-23): `docs/design/weightless.md` and `docs/design/brand.md`. The home
  hero's 3D objects use `three`, loaded after the page; without WebGL or with data saving on, the
  pictures from `scripts/render-objects.mjs` stay.
- **Logo**: the shop name as text (no Paper logo or "Paper sign", ADR-0008).
- **Images** come from the API's stored WebP thumbnails, not the Next.js optimizer: queries request
  `url(size: …, format: WEBP)` at the sizes a component needs (cards 256/512, gallery 1024/2048,
  thumbnails 128), and `ProductImage` renders `<img srcset sizes>` with width, height, lazy loading,
  and `fetchPriority="high"` for the one LCP image per page. The API generates each size once and
  keeps it in S3, so the storefront container needs no image CPU or disk cache.
- **Accessibility**: semantic landmarks, visible focus, labelled controls, keyboard-operable
  drawer and menus (Radix), `aria-live` for cart and form errors, color contrast at WCAG AA. Biome's
  a11y rules are on; M4.11 runs axe on the golden paths.

### 10.13 Security

- **Secrets**: the storefront container gets only `API_URL`, `STOREFRONT_URL`, `TRUST_PROXY`,
  `IMAGE_ORIGINS`, `PAYMENT_PROVIDERS` and `NODE_ENV`, never the API's `.env.prod` (database
  password, S3 keys, `SECRET_KEY`). `src/lib/env.ts` (server-only) validates them at boot and the
  server refuses to start on a bad value. `IMAGE_ORIGINS` must list the API's public origin (image
  URLs point at its `/thumbnail/` endpoint until a size exists) and the media origin it redirects
  to: CSP checks every hop. Development defaults to `http://localhost:4000,http://localhost:8333`.
- **Headers**, set at runtime in `proxy.ts` on every document: a Content-Security-Policy
  (`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: <IMAGE_ORIGINS>; font-src 'self'; connect-src 'self'; frame-ancestors 'none';
  base-uri 'self'; form-action 'self'; object-src 'none'`), `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`,
  `Permissions-Policy` (camera, microphone, geolocation off). HSTS is Caddy's. Scripts need
  `'unsafe-inline'` because per-request nonces would make every page dynamic and defeat the
  prerendered catalog; the XSS defences are React's escaping and the rich-text rule below.
- **Rich text** (EditorJS from products, categories, collections, pages) is rendered block by
  block into React elements; the inline HTML inside a block passes an allowlist sanitizer (`xss`,
  as Paper: `b i u s a br` only, `a` with `http(s)`/`mailto` hrefs and `rel="noopener noreferrer"`).
  No other `dangerouslySetInnerHTML`.
- **Server Actions** validate every input on the server, re-read state from the API, and return
  typed results; they never trust a client-sent price, amount, owner or gateway outcome.
- **Abuse**: login is throttled by the API per shopper IP (§10.2). `requestPasswordReset` and
  `accountRegister` are not throttled by the API yet (follow-up in PLAN).

### 10.14 SEO

`generateMetadata` on every route: title template `%s | <shop name>`, a description (plain text
from the first EditorJS paragraph, 160 characters), canonical URL from `STOREFRONT_URL`,
Open Graph (`og:locale` `mn_MN`) with the product's
1024 px thumbnail (a static default elsewhere; no generated OG images). JSON-LD `Product` (offers in
MNT, availability) and `BreadcrumbList` on the PDP, `Organization` on home. `sitemap.ts` lists
products, categories, collections and pages; `robots.ts` disallows cart, checkout,
account, order, search and `/api/`.

**Unknown slugs are soft 404s** (lead, 2026-11-24, M4.2): a product, category, collection or page
slug is resolved in a data island after the prerendered shell has been sent, so the response is
HTTP 200 with the Mongolian 404 page and `noindex` (Next's documented behaviour for a streamed
`notFound()`; Googlebot gets the same). Search engines drop such pages; only the sitemap's URLs are
canonical. A hard 404 would need the slug known before streaming (a proxy-level check); revisit
in M4.10 if Search Console reports soft 404s.

### 10.15 Operations

- **Health**: `GET /api/health` → 200 (liveness only; the API has its own readiness).
- **Logs**: JSON lines on stdout (`src/lib/log.ts`, no dependency): API failures from the kernel,
  Server Action failures with their request id, and Next's `onRequestError`. No PII, no variables.
- **Errors**: `error.tsx` (retry button), `global-error.tsx`, Mongolian 404s; error
  pages never show stack traces or API messages.
- **Deployment** (M4.12): `output: "standalone"` image (`Dockerfile` target `storefront`, built for
  the instance's arm64), a `storefront` Compose service on the existing t4g.small with a memory
  limit, a Caddy site block for `dino-craft.lol` (and `www.` redirecting to it), DNS records at Porkbun,
  `dino-craft.lol` added to the API's `ALLOWED_CLIENT_HOSTS`, and the deploy workflow shipping the
  image. One instance: the in-process cache is enough.

### 10.16 Testing

| Layer | What |
|---|---|
| Unit (Vitest, node) | kernel results and errors, `Set-Cookie` parsing, client IP, safe redirects, checkout flow, listing param normalization, money and date formatting, EditorJS rendering and sanitizing |
| Components (Vitest + Testing Library, jsdom) | forms' error states, cart quantity control, buy box variant selection |
| Contract | `pnpm codegen` validates every document against the schema (CI drift check); the cookie parser's test uses the exact format of the API's `sessionCookie()` |
| End-to-end (Playwright, `e2e/`, M4.11) | a guest buys; a customer registers, confirms by the Mailpit email, buys and sees the order; axe on each page of those paths |
| Performance (M4.10) | Lighthouse on mobile: ≥ 90 performance and accessibility on PLP and PDP against a production build |

### 10.17 Performance budget

LCP ≤ 2.5 s and CLS ≤ 0.1 on a mobile profile for home, PLP and PDP; first-load JavaScript of a
catalog page ≤ 150 kB gzipped; every image has explicit dimensions; no client data fetching on
catalog pages; fonts preloaded with `display: swap`.

### 10.18 Deliberate differences from Paper

| Paper | Here | Why |
|---|---|---|
| `/{locale}/{channel}/…`, channel and language pickers | `/…`, Mongolian only | One channel (ADR-0005), one language (owner, 2026-11-24) |
| `/checkout` and `/order/{hmac}`, own checkout i18n | `/checkout`, `/order/{token}`, one message file | One string system; the order token is already random (M15.3) |
| `/api/auth/*` route handlers, JWT cookies, refresh tokens | Server Actions, one opaque session token | ADR-0006 sessions; actions get Next's Origin check for free |
| Kernel with operation registry, app token, data lock files | three functions, no app token | We have no app token; the boundary rule and review replace the lock files |
| `next/image` over Saleor thumbnails | `<img srcset>` of the API's stored thumbnails | No optimizer CPU or cache on a 2 GB host; thumbnails are already resized and stored |
| Attribute facets, matrix variant picker, PDP/PLP template registries | category, collection, price, sort; non-matrix buy box; one layout each | No attributes (owner, 2026-11-19); one shop needs one layout |
| CMS sections from Saleor models, announcement bar | home: hero copy from messages, featured collection, category tiles | No page types/attributes in our API |
| Stripe, analytics, Vercel cost tooling, `/order/find`, delete account, cross-tab chrome sync | not built | Not in M4 (later milestones or no API support) |
| Webhook-driven revalidation | time-based (two minutes) | No webhooks yet (ADR-0015) |
| Header nav and mobile menu from the `navbar` menu | the published category tree: top level in the nav row, a panel per category, a `/categories` screen on phones; empty categories hidden, sorted by product count | The owner keeps one tree, not a copy in a menu; counts need the tree (owner, 2026-12-09, M17.3) |

---

## 11. Testing and local infrastructure

**Infrastructure:**
- `docker-compose.yml` runs PostgreSQL 18, the S3 server for media, and Mailpit (SMTP `:1026`,
  web UI `:8026`; not 1025/8025, which the reference saleor-platform stack uses). There is no Redis.
- The worker runs on the host too: `pnpm --filter @commerce/api worker` (M8).
- Apps run on the host: `pnpm dev` starts API `:4000`, dashboard `:5173`, storefront `:3000`.
- Seed script: a superuser, the warehouse, shop settings, and a small demo catalog.

**Tests:**

| Layer | Tool | What |
|---|---|---|
| Money and pure helpers | Vitest | unit |
| Services and queries | Vitest + real Postgres | one `commerce_test` database (name must end in `_test`), created if missing and migrated once per run; `getDb()` points at it via `DATABASE_URL` in `vitest.config.ts`; files run sequentially; tests that write data truncate their tables (never seeded config like `shop_settings`) — pattern from dino-publishing |
| GraphQL contract | Vitest + Yoga `fetch` | permissions, error shapes, pagination |
| Concurrency | Vitest + parallel transactions | overselling and double-complete scenarios (M5.4) |
| Dashboard | Vitest + Testing Library | variables builder, URL state, forms. The Glide canvas is not unit-tested |
| End-to-end | Playwright (`e2e/`, `pnpm e2e`) | the golden path: staff creates a product in the dashboard → a customer buys it through the API → staff fulfils and prints it → staff creates an order by hand (draft: products, customer, address, shipping), finalizes and fulfils it (M9.7, M13; fresh `commerce_e2e` database) |

**Checks:** `typecheck`, `lint`, `test`, a schema-print diff, and a `drizzle-kit check` of the migrations, all orchestrated
by Turborepo.

---

## 12. Intentional extension points

Each one is designed so it can be added without rewriting what exists:

| Future capability | Today's preparation | What adding it would take |
|---|---|---|
| Multi-channel / multi-currency | currency stored on every money row; orders and checkouts snapshot currency | `channel` + listing tables, move price/publish fields into listings, `channel_id` on checkout/order (ADR-0005) |
| Multi-warehouse | `stock` keyed by warehouse | warehouse selection strategy in `inventory.allocate` |
| Checkout stock reservations | allocation code centralized in `inventory` | `reservation` table + filter `available` by active reservations (Saleor `Reservation`) |
| Taxes | API returns `TaxedMoney` | a tax calculator called from `calculateTotals`; tax columns on order lines |
| Promotions/vouchers | totals computed in one function | discount lines into `calculateTotals`; snapshots on order |
| Product types and attributes | `product` has no type yet | `product_type`, `attribute`, `attribute_value` tables; dashboard attribute editors |
| Translations | text in plain columns | `*_translation` tables + a language argument |
| Real payment providers | `payments` provider adapter interface (one method set: authorize/charge/refund/void) | a Stripe adapter + webhook endpoint |
| Webhooks/apps | outbox (M8) | outbound webhook deliveries consuming the outbox |
| Search | `search` argument isolated | `tsvector` column/index or an external engine |

---

## 13. Known trade-offs (read before disagreeing)

- With no checkout reservation, a customer can reach the payment step and then fail at completion
  with `INSUFFICIENT_STOCK`. This is acceptable at our scale and is surfaced clearly in the UI.
- Live price computation means the price at the moment of completion wins. Payment-coverage checks
  catch cases where the price changed upward.
- A single GraphQL endpoint for staff and customers means every staff-only field needs an explicit
  permission check. The trade-off is fewer endpoints, and it matches Saleor.

---

## 14. Owner assistant (M20, ADR-0017)

A private assistant for the owner in Telegram. It is not part of the shop's request path: it is a
client of the public GraphQL API like the dashboard, with its own query-only app token.

```
owner (Telegram) ⇄ OpenClaw gateway (owner's Mac; later the EC2 instance, M20.7)
                        │ model calls: OpenCode Go, deepseek-v4.1-flash, only when the owner writes
                        └─ stdio ─ apps/assistant-mcp ─ HTTPS GraphQL, app token ─ API
```

- **apps/assistant-mcp:** six read-only tools (ADR-0017 §5) over fixed query documents typed from
  `schema.graphql`; caps of 500 orders or variants per call with a "partial" flag; dates in
  `Asia/Ulaanbaatar`; sums with `@commerce/contracts`; no addresses beyond the city, no phones, no
  payment references in tool results.
- **OpenClaw:** one agent; only the `assistant-mcp` tools, named one by one; no shell, files, web,
  browser, sessions, memory writes, skills or scheduled runs; Telegram allowlist with the owner's
  user id only; gateway on loopback; version pinned. Config and operation: `docs/assistant.md`.
- **Secrets:** the OpenCode key, the Telegram bot token and the app token live only on the
  assistant's host. Revoking the app token in the dashboard cuts the assistant off at once.
