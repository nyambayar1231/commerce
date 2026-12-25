# PLAN

Hierarchical roadmap. Only the owner advances status to **Approved**; an agent never starts a
milestone that is not Approved and stops after each sub-milestone.

Status legend: `Draft` → `Approved` → `In progress` → `Review` (waits for the owner's sign-off) →
`Done` (or `Deferred`).

| Milestone | Title | Status |
|---|---|---|
| M11 | Dashboard in Mongolian and English | In progress |
| M4 | Storefront (Paper-like, production ready) | In progress |
| M16 | Real payments (Wire first, QPay direct later) | In progress |
| M17 | Storefront redesign: Homely's own look | In progress |
| M18 | Facebook and Instagram: catalog, ads and an AI reply bot | Draft |
| M19 | Store and chat sales: hidden-online products, order source, counter checkout with barcodes | Draft |

Finished milestones are removed from this file; their specs, results and decisions are in git
history (`git log -- PLAN.md`), the ADRs and ARCHITECTURE.md. Done so far: P0 (planning), M0
(foundations), M1 (identity: staff auth & permissions), M2 (catalog, 2026-11-11), M3 (inventory, 2026-11-11), M5 (checkout API, 2026-11-11), M6 (orders, 2026-11-11), M7 (customer accounts, 2026-11-12), M8 (background jobs and email, 2026-11-12), M9 (hardening &
deployability, 2026-11-12), M10 (deploy to AWS, 2026-11-13), M12 (continuous deployment, 2026-11-14), M13 (draft orders and order printing, 2026-11-14), M14 (simpler product creation, 2026-11-19), M4.0 (storefront programme setup: ADR-0008 amended, ADR-0015, multi-model AI team, 2026-11-19), M15 (API and dashboard for the storefront: password reset, address book, account settings, guest order lookup, collections, pages, menus, 2026-11-24).

## Open items from finished milestones

- **M15 (owner actions):** give staff groups the new `MANAGE_PAGES` / `MANAGE_MENUS` permissions in Configuration → Permission Groups (superusers already have them), and fill the empty `navbar` and `footer` menus before the storefront's header and footer (M4.4) go live.


Accepted by the owner as documented (2026-11-11); each is revisited when a milestone needs it:

- **M1.1.6 login page simplifications:** shop name instead of the Saleor logo (trademark); no
  "Forgot password?" link until M8; no OIDC buttons; Macaw `Spinner` instead of SaleorThrobber.
- **M1.1.7:** no "Account Settings" item in the user menu until the staff detail page exists.
- **M1.2.3 left out of the staff API:** channels, metadata/note, `redirectUrl` + set-password email
  (M8; until then `staffCreate` users can't log in), LEFT_NOT_MANAGEABLE_PERMISSION,
  `Group.userCanManage`, deprecated `*Errors` fields, `UserPermission.sourcePermissionGroups`.
  Concurrent duplicate creates hit the unique constraint as a 500, not a payload error.
- **M1.2.4:** `/configuration` and its menu item use `MANAGE_STAFF | MANAGE_SETTINGS |
  MANAGE_SHIPPING` (our planned configuration pages); Saleor's menu filter moved into a pure
  `filterMenuItemsByPermissions` for unit tests.
- **M2.1 (categories) left out or different from Saleor:**
  - API: no background image, SEO, metadata, translations, `products`; categories can't
    be re-parented (as Saleor). `PRODUCT_COUNT` sort and the products column arrive with M2.2.
  - Dashboard: description edited as plain text (stored as EditorJS, decision 4); no
    SEO card (so no slug editing), Products card, background image, metadata, translations or
    GraphiQL buttons; "All Categories" is plain text (no saved filter presets); search has no
    syntax tooltip.
  - Ported Saleor code trimmed to what categories use: Datagrid (no editing, fullscreen, column
    picker, row menus, tooltips), notifications (no "dismiss all" / stack sync, no jotai), Form /
    useForm (no exit-dialog wiring), modal (no steps), TopNav (no channel picker / subtitle line).
  - Look: "No. of rows" is Macaw 3's Select (Saleor: legacy MUI select); in-grid spinner is an arc
    (Saleor's throbber shape elsewhere replaced by Macaw's Spinner); Subcategories card has no
    tree expansion, fixed column widths, our TablePagination; selecting a parent doesn't
    auto-select its loaded children; the "load more" row's checkbox outline still shows (not
    compared with Saleor, which needs >50 children).
  - Architecture: dashboard switched to React Router's data router (needed by `useBlocker` for the
    exit-form dialog).
  - Dev data: `pnpm cli seed-catalog` creates a demo category tree (safe to re-run).
- **M2.2 (products API + list) left out or different from Saleor:**
  - API: single-channel deviations `Product.isPublished`/`publishedAt`/`minimalVariantPrice`,
    `ProductVariant.price` (ARCHITECTURE §4); no product types, attributes, media, `where`/`filter`
    (M2.3) or `productVariants` connection; `PRODUCT_COUNT` counts all products in the subtree
    (as Saleor) while `Category.products.totalCount` counts the visible ones.
  - Category screens: the "Products in …" card is read-only (owner, 2026-11-11: a product's
    category is set on its page), a plain list instead of Saleor's GridTable, and "Hidden" for
    future-dated products (Saleor: "Scheduled").
  - Product list: availability and dates as plain text cells (no status/date cells), price =
    lowest variant price (no range), no filter presets, tiles view or export; the
    Published/Hidden rule is duplicated in two files.
  - Column picker: static columns only; widths/order in localStorage (`columnPickerSettings`)
    instead of Saleor's user-account metadata; a plain button instead of macaw's IconButton.
- **M2.3 (product filtering) left out or different from Saleor:**
  - API: `products(where:)` is a subset of Saleor's `ProductWhereInput` (ids, name, slug, category
    subtree, hasCategory, isPublished, price, minimalPrice, updatedAt, AND/OR); the shop currency is
    a constant (`SHOP_CURRENCY = "MNT"` in `productWhere.ts`). `CategoryFilterInput` gained `ids` only (no slugs/metadata/updatedAt);
    a malformed or foreign ID is a top-level error (our `fromGlobalId`), Saleor's `filter.ids` is
    laxer.
  - URL: category values are global IDs (Saleor: slugs); labels are looked up with
    `categories(filter: {ids})`. Everything else is Saleor's format (`0[s2.category][0]=…&1=AND`).
  - Filter UI: panel layout only (no popover/inline), fields price, category, is published, has
    category, updated at; no presets, attributes, channel, constraints or analytics; the left operand
    is filtered locally (static operands). Saleor's range check tests the lower bound twice; ours
    checks both ends.
  - Known gap: the category picker does not load more on scroll (a Macaw 3.1.0 bug —
    `useInfinityScroll` observes the input label, so `onScrollEnd` never fires; Saleor uses the same
    version, its demo has only 18 categories). Typing searches all categories.

- **M2.4 (product & variant editing) left out or different from Saleor:**
  - Owner decisions (2026-11-10): publishing needs a category (Saleor's `PRODUCT_WITHOUT_CATEGORY`)
    and ≥1 variant (ours, `PRODUCT_WITHOUT_VARIANTS`); the last variant of a published product
    can't be deleted; the Variants card is a read-only grid (Saleor: editable grid + bulk
    mutations); `productVariantBulkCreate`/`BulkUpdate`/`BulkDelete` not built.
  - API: no variant `weight`, no `publishedAt` input (publishing sets it to now, unpublishing
    clears it); `productDelete`'s payload lists `variants` as empty (the rows are gone).
  - Dashboard: create dialog is name + category (no product-type picker, title "Create product");
    plain "Create Product" button (no split button / export menu); product page has no SEO/slug,
    attributes, collections, taxes, metadata, GraphiQL, "product doctor"; the availability
    card has no channels, available-for-purchase or scheduling; description is plain text. Variant
    pages: no reordering, search or thumbnails in the navigation, no attributes, media, stock
    (M3), weight, checkout limits or metadata; the two-column layout doesn't stack on narrow
    screens. Variants card: no search, column picker, row selection or per-channel columns.
  - Every save sends the whole product form, so a published product that lost its category (the
    category was deleted) asks for a category on the next save.

- **M2.5 (product media) left out or different from Saleor:**
  - Owner decisions (2026-11-10/11): S3 from the start, SeaweedFS in dev/tests, `sharp`,
    JPEG/PNG/WebP/GIF up to 10 MB (ADR-0014); drag reorder with `@dnd-kit`; single delete only;
    native file drop (no `react-dropzone`); uploads via `apollo-upload-client` 18.0.1 (the Apollo
    Client 3 line).
  - API: images only (no `mediaUrl`/oEmbed/video); `ProductMedia.url` without `size` is the
    original (Saleor: 4096 thumbnail); thumbnails are auto-oriented from EXIF (Saleor doesn't);
    reorder maps an unknown id to `NOT_PRODUCTS_IMAGE` (Saleor: `NOT_FOUND`); no original-image
    proxy (`/thumbnail/<id>/`), no `productMediaBulkDelete`; thumbnail generation is limited per IP since M9.4.
  - Dashboard: no "Upload URL", no tile selection / Select all / Delete (n), no metadata dialog or
    translations button on the image page; an unknown image id shows NotFound (Saleor: endless
    skeleton); the alt field shows the API's error message (Saleor shows none); Save is disabled
    without changes; the product list has no tile view.
  - Owner decision (2026-11-11): a failed upload shows a toast per file with the API's reason,
    titled with the file name, before Saleor's "Couldn't process image" summary (Saleor shows only
    the summary).

- **M3 (inventory) left out or different from Saleor:**
  - Owner decisions (2026-11-11): no `allocation` table until order placement (M5.4;
    `quantity_allocated` stays 0); one warehouse seeded by the migration, no address and no
    warehouse pages; `stockAvailability` in the API only; catalog's GraphQL files compose with
    inventory (ARCHITECTURE §2). API deviations (INVALID stock errors, top-level unknown variant,
    variant-create error order) are in ARCHITECTURE §4.
  - Dashboard (owner, 2026-11-11): Assign Warehouses is a simplified checkbox dialog (no search or
    infinite scroll); no channel gating, stock visibility hint, spreadsheet paste or "configure a
    warehouse" link. Stock errors are notifications (Saleor shows none on the card); warehouses are
    loaded with `warehouses(first: 100)`, no paging.
  - Known gap: after Assign Warehouses, the new row's quantity input doesn't keep focus (the modal
    restores focus on close); not compared with Saleor.
  - The composite `VariantUpdate` selects only `productVariant { id }` on the stock delete/create
    payloads: their pre-update stocks otherwise overwrite the updated ones in Apollo's cache
    (found in the manual check).

- **M5 (checkout API) left out or different from Saleor:** owner decisions 1–7 (2026-11-11): flat
  shipping list with an API-only admin and `pnpm cli seed-shipping`; Saleor's transaction API with a
  built-in dummy gateway; required-fields address validation; the checkout id is its token; public
  checkout API; `shippingPrice*` without zones; minimal orders. API deviations are in ARCHITECTURE §4.
  - Known gaps: a staff `shippingPriceDelete` racing a buyer's `checkoutDeliveryMethodUpdate` can
    deadlock (Postgres aborts one, a 500); two `transactionInitialize` calls on different checkouts
    with the same idempotency key at the same moment hit the unique constraint as a 500.
  - Shipping prices (0013) and payment amounts (0014) were created as `integer` and widened to
    `bigint` in 0015 (variant prices and order totals are `bigint`).
  - No dashboard work: checkout has no Saleor dashboard pages; orders arrive in M6.
- **M6.2 (order list) left out or different from Saleor, awaiting the owner's OK:** no "Create
  order" button (no draft orders), help link, GraphiQL/settings menu, filter presets or search
  tooltip; no Net, Delivery or Channel columns and no empty spacer column; the menu's Fulfillment
  group has only Orders; a URL without a sort is redirected to number descending (Saleor's
  effective default); search keeps the chosen sort (Saleor: `rank`); pill colors are OKLCH only (no
  chroma-js fallback); a row opens the not-found page until M6.3. Found, not fixed: the sort arrow
  doesn't show in list headers (the product list too, so it predates M6.2).

- **M6.3 (order detail, read-only) left out or different from Saleor, awaiting the owner's OK:** no
  page menu (cancel arrives in M6.5; no GraphiQL or metadata), invoices, customer note, widgets or
  price-breakdown modal; the lines grid has no column picker, row menu, "is gift"/override/reason
  columns or discounted prices, and keeps Saleor's widths (Price/Total need a sideways scroll at
  1440px); the customer card has no profile/orders links, editing or copy buttons and always prints
  the billing address (our addresses are separate copies); transaction tiles have no actions,
  payment-method details, external link or actor avatar; history has no notes, docs link,
  expandable details or relative times ("Nov 11, 2026, 9:27 PM" instead of "22 minutes ago");
  "Placed …" uses the browser's time zone; amounts have no minor digits (Saleor prints two).

- **M6.4 (order lifecycle API):** owner decision (2026-11-11): refunds need the new
  `HANDLE_PAYMENTS` permission (Saleor's), so staff must be given it before they can refund. API
  deviations (mark as paid charges the uncovered rest, REFUND-only actions, the extra fulfill
  checks) are in ARCHITECTURE §4. Not built: Saleor's `TRANSACTION_MARK_AS_PAID_FAILED` event.

- **M6.5 (order actions in the dashboard) left out or different from Saleor, awaiting the owner's
  OK:** the Fulfill page shows the single warehouse instead of a picker (no change-warehouse
  dialog), has no tracking number, "send details" checkbox or stock-exceeded dialog, and its stock
  column treats a tracked line's own reservation as its quantity left to fulfil (the API has no
  `OrderLine.allocations`); fulfillment cards have no tracking, approve, cancel or refund actions;
  no timeline/line-matrix toggle or Return button; "Mark as Paid" shows whenever the order's
  `actions` include it (Saleor: only for orders with no payment at all); Refund is a button and an
  amount dialog on the transaction tile, shown only with `HANDLE_PAYMENTS` (Saleor: grant/send
  refund pages); history details are a line under the title (no expandable panel).

- **M7 (customer accounts), lead's decisions awaiting the owner's OK:** login stays one
  `tokenCreate` for staff and customers, without ADR-0006's session `kind` column (`is_staff`
  says which kind a session is); `order(id)` and `User.orders` are readable by the owner or
  `MANAGE_ORDERS` staff (Saleor returns any order to anyone holding its id), and `Order.events`
  became `MANAGE_ORDERS` only, as in Saleor; customers are Saleor's customer set (non-staff users
  plus staff who placed an order); deleting a customer keeps their orders and ends their sessions.
- **M7 API, different from Saleor, awaiting the owner's OK:** `accountRegister` returns only
  `requiresConfirmation` and `errors`; `User.checkouts` needs the user or `MANAGE_CHECKOUTS`
  (Saleor checks nothing) and lists open checkouts only; `customerUpdate` refuses staff accounts
  (Saleor edits any user); `customers` searches email and names only (no `where`, no `RANK`);
  `user(id)` takes the id only; `customerBulkDelete` errors keep their code; `Order.user` drops
  Saleor's HANDLE_TAXES; `User.orders` filters by status only. A registration racing a guest
  checkout of the same email can leave that one order unlinked.
- **M7.4 (customer list) left out or different from Saleor, awaiting the owner's OK:** no
  conditional filters, customer-type tabs, company name or external reference columns; the
  menu item and page open for `MANAGE_STAFF` alone (Saleor's), but the API refuses that user the
  list. The sorted column shows no arrow (same in the order list; not investigated).
- **M7.5 (customer pages) left out or different from Saleor, awaiting the owner's OK:** no
  addresses card or page, note, metadata, GraphiQL, customer type, attributes, external
  reference, gift cards or window titles; no channel picker, so the recent-orders KPI subtitle
  ("… in {channel}") is left out and amounts are whole MNT; Recent Orders is a plain table (no
  channel column) and "View all orders" opens the order list searched by the customer's email
  (Saleor filters by customer); the order card's "View orders" link is left out; a bulk delete
  with refused rows closes the dialog and names each refusal (Saleor shows "Unknown error").

- **M8 (background jobs and email), lead's decisions awaiting the owner's OK:** account
  confirmation is always on (`accountRegister` needs a `redirectUrl` on an `ALLOWED_CLIENT_HOSTS`
  host; unset means localhost and 127.0.0.1, as Saleor in DEBUG; login refuses unconfirmed
  accounts), replacing M7 decision 1; guest orders link on confirmation, and checkout completion
  gives guest orders only to confirmed accounts (Saleor: any active one); stateless HMAC tokens
  signed with `SECRET_KEY`, valid 3 days, single-use because they hash the confirmation state;
  our own plain-text + HTML templates with Saleor's wording (no MJML, no order-details link); the
  pg-boss job table is the outbox, the worker is a separate process, delivery is at least once.
- **M8 notes:** Mailpit runs on 1026/8026 (the reference saleor-platform stack holds 1025/8025);
  `packages/db` lists `pg` and `@opentelemetry/api` as devDependencies only to keep one
  drizzle-orm variant (see `pnpm-workspace.yaml`); the API test runner dropped the `import`
  resolve condition, which broke node-postgres. Customers created by staff start unconfirmed (as
  Saleor) and, like staff created by staff, can't log in until a set-password flow exists. No
  resend-confirmation mutation yet: a lost email means the account can't be confirmed until one
  is built. The storefront page that receives the confirmation link is M4.

- **M9 (hardening & deployability), lead's decisions awaiting the owner's OK:** config is checked
  at start by `apps/api/src/config.ts` (API and worker; the CLI keeps per-command checks), with
  production rules; login throttling is Saleor's, but the client IP behind `TRUST_PROXY=true` is
  the *last* X-Forwarded-For entry (Saleor: the first, forgeable); the `rate_limit` table belongs to
  a new `rateLimit` module; thumbnail generation is limited to 60 per IP per minute (Saleor has
  none); one `Dockerfile` with `api` and `web` targets, the API runs from TypeScript sources (no
  build step), `web` is nginx with the dashboard and an API proxy on one origin, SeaweedFS and
  Mailpit stand in for S3/SMTP in `docker-compose.prod.yml`; the golden path has no "mark as paid"
  and opens the order by URL; CI is one GitHub Actions workflow (checks, e2e, image builds).
- **M9 notes:** CI's first run on GitHub (2026-11-12, run 43195696034) failed one test:
  `auth.test.ts` "lets only one of two simultaneous attempts from an IP through" got two successes
  (images and e2e jobs passed). A flaky test, fixed in M10.1. The order and product grids are canvas (Glide), so e2e tests can't read rows;
  old millisecond product-list cursors are now refused as invalid. ADR-0014 still says thumbnail
  rate limiting "comes with M9" (left unchanged: accepted ADRs change only with the owner).
- **M10 (deploy to AWS), as documented in docs/deploy.md "AWS (production)":** live at
  https://admin.dino-craft.lol since 2026-11-13 (CDK stack `Commerce` in ap-northeast-2, one
  t4g.small, S3 media, Resend email, Caddy HTTPS, nightly backups); acceptance checked with the
  owner (certificate, image upload to S3, Resend email, backup restore, CI green). Open:
  - **AWS free plan ends** when the credits run out or after six months (around 2027-05); the
    account must be upgraded to the Paid plan before then or AWS closes it.
  - **Domain** `dino-craft.lol` (Porkbun) has auto-renew off; it expires 2027-09-10.
  - **Releases are manual** (images built on the Mac, through the artifacts bucket, loaded via
    Session Manager); no CI-driven deploys.
  - The deployment decisions (AWS, one instance, Postgres in a container, Caddy, CDK) live in PLAN
    history and docs/deploy.md; no ADR was written. Proposed: ADR-0015 for them.
  - `infra/aws/cdk.context.json` (committed, as CDK recommends) holds the AWS account id in this
    public repository. The 85 unset CDK feature flags keep their defaults.
  - A test customer `nyambayarlucky+m10test@gmail.com` (unconfirmed) is in the production database.
  - Browsers that opened admin.dino-craft.lol while it was Porkbun's parking page cached its 301 to
    dino-craft.lol for `/` (cleared by emptying the browser cache).
- **M12 (continuous deployment), as documented in docs/deploy.md "Releasing a new version":** every
  green push to `main` deploys itself (`.github/workflows/deploy.yml` → `scripts/deploy/release.sh`
  through Session Manager), GitHub → AWS through OIDC with the immutable subject; checked with an
  untouched push (run 43577402519). Open:
  - Every push to `main` deploys, docs-only ones too (about 1.5 min, with a restart of a few seconds).
  - `actions/checkout@v4` and `aws-actions/configure-aws-credentials@v4` run on the deprecated
    Node 20 (GitHub warns); move to their next majors when they exist.
  - Images in the artifacts bucket expire after 7 days; a rollback rebuilds from the commit anyway.

---

- **M13.2 (draft order API), lead's decisions awaiting the owner's OK:** `order_event` stays append-only except
  that a draft's events are deleted with the draft (migration 0021 replaces the trigger function);
  `orderFulfill`/`orderMarkAsPaid` refuse a draft (`INVALID`) and `orderCancel` answers
  `CANNOT_CANCEL_ORDER` (Saleor's can_cancel); a draft's customer can't read it through
  `order(id)` or `me.orders`; `OrderError` gained Saleor's `addressType`; `Order.shippingMethod`
  is null for orders placed from a checkout (they keep only the name and price).
- **M13.3, awaiting the owner's OK:** `draftOrderCreate` takes no `lines` (Saleor's dashboard
  creates an empty draft, then adds lines); no line `price` overrides; a line holds at most
  10,000 items (`INVALID_QUANTITY`, ours: keeps totals safe integers); the line mutations edit
  drafts only (`NOT_EDITABLE`, Saleor also edits unconfirmed orders); every line change re-reads
  all of the draft's line prices and names from the catalog. Catalog now owns the "published"
  rule (`isProductPublished`), which checkout reuses.
- **M13.4, awaiting the owner's OK:** finalizing needs a customer email (`REQUIRED` on
  `userEmail`; Saleor allows none, our orders and their CHECK require one); the shipping price is
  the method's price at finalization; a failed finalization still saves the re-read line prices
  and shipping price (the draft follows the catalog anyway); short stock is one
  `INSUFFICIENT_STOCK` error per variant naming its lines (Saleor: per line and warehouse).
- **M13.5 left out or different from Saleor, awaiting the owner's OK:** "Create order" creates the
  draft at once (Saleor first asks for a channel); the Drafts list has no channel column, filters,
  presets, row selection or bulk delete; "All draft orders" is plain text (no presets); the date
  column uses the order list's date cell (Saleor: text).
- **M13.6 left out or different from Saleor, awaiting the owner's OK:** M13.6 was split in two
  (page and lines; customer, addresses and shipping in M13.7), so the golden path moved to M13.8.
  The lines are a plain table like the Fulfill page's (Saleor: an editable Glide grid with a row
  menu): the quantity saves on blur or Enter, a trash button removes; no "is gift", status,
  discount or metadata columns. The add-products dialog shows the first 20 published matches (no
  infinite scroll or "load more variants") and adds one of each chosen variant. Finalize and line
  errors are error toasts (Saleor shows some next to the fields); Finalize opens the placed order
  at /orders/:id. No channel alert, metadata, notes or widgets. Saleor's Mongolian for "order
  line" toasts said "order list" and is corrected.
- **M13.7 left out or different from Saleor, awaiting the owner's OK:** the API gained Saleor's
  `Shop.countries` (every known country; Saleor lists its shipping zones' countries) for the
  address form. "Change customer" searches accounts or takes "Use email: …" as Saleor, but without
  Saleor's customer-change dialog (no address books to copy addresses from). Addresses are edited
  for any draft, also an email-only one (Saleor: only with an account), with Saleor's "Add new
  address" form only and its "Set the same for billing / shipping address" checkbox. The shipping
  dialog lists active methods only (Saleor also shows unavailable ones, disabled). Found, not
  fixed: the golden path's variant sometimes has an empty name (the line shows "-"); it predates
  M13.
- **After M13 (owner, 2026-11-14): no shipping or tax for now.** A draft finalizes without a
  shipping address or method (migration 0022: placed orders need only an email and a billing
  address); the dashboard shows no Tax row, and shows Shipping and the shipping address only on an
  order that has them (older checkout orders); the draft page edits the customer and the billing
  address only; the print view follows. Finalize's errors are shown in red next to the customer,
  the billing address or the lines, with one toast saying so. Checkout still requires shipping
  (revisit with the storefront, M4).
- **Draft page after M13 (owner, 2026-11-14): no billing address, Saleor's editable lines grid.**
  A draft finalizes without a billing address too (migration 0023: a placed order needs only an
  email); the dashboard shows an address only on an order that has one, and the draft edits none
  (the address dialog is gone). The lines are Saleor's Glide grid: quantity edited in the cell
  (saves when the cell is left), column picker, row "⋮" menu with "Product details" and "Remove
  product" (Saleor's confirmation dialog); Finalize's per-line errors show in the Status column.
  Our Datagrid gained Saleor's cell editing, change tracking, number cell and row actions. Left
  out: discounts, "is gift", the metadata button; Status shows one pill (Saleor: a
  tags cell from glide-data-grid-cells). Mongolian for the new texts is ours except "Статус".
  "Add products" is now Saleor's dialog: picker header with the search, a 56px-row table with
  Saleor's legacy 48px-hit-area checkboxes (redrawn from macaw-ui 0.7, CC-BY-4.0) and 40px
  thumbnails; the title names the shop ("Add product from {shop}"). Still the first 20 matches (no
  infinite scroll, backfill or "load more variants").
- **M13.1 (print):** our own print view (Saleor has none), approved by the owner (2026-11-14).
- **M14 (simpler product creation, owner 2026-11-18/19):** create = name + category + price
  (default variant named after the product, published); free-text variant names, optional typed
  SKU; Saleor's editable Variants grid saved per changed row (no bulk mutations, no row deletion,
  fullscreen or generator); variant media chosen from the product's images (Saleor's VariantMedia),
  thumbnails in the variant navigation only, as in Saleor. Not fixed, needs the owner's go:
  - Locally the golden path fails at "staff adds products to the draft and changes a quantity"
    ("Order line updated" never shows), also on `85d616e` before M14; CI passes.
  - Dark theme: a red error cell's text is hard to read (Macaw's dark `background.critical1` is a
    light pink under light text); Saleor paints the same colour.
  - Clearing a stock cell sends nothing (never removes a stock row); needs an API/UX decision.
  - Deviation: an error cell also overrides Glide's selection accent, so a rejected cell is red at
    once (Saleor's stays grey until the selection moves).
  - `variantMediaAssign` on a media deleted at the same moment returns a server error, not
    `NOT_FOUND` (rare race).

## M11 — Dashboard in Mongolian and English
- **Objective:** every dashboard screen reads in Mongolian or English; a staff member picks the
  language in Account settings, as in Saleor, and the choice is remembered.
- **Concepts:** ICU messages with react-intl, message extraction (formatjs), lazy-loaded locale
  files, locale-aware dates and numbers, translation coverage as a test.
- **Saleor reference:** `../saleor-dashboard/src/components/Locale/Locale.tsx` (provider,
  localStorage `locale`, lazy `locale/<code>.json`), `src/staff/components/StaffPreferences/`
  (the "Dashboard language" card on the staff details page of the signed-in user, reached from the
  user menu's "Account Settings"), `locale/mn.json` (Crowdin, partial). Our messages already use
  react-intl with Saleor's ids (319 of 329); Saleor's mn.json translates 102 of them.

**Owner decisions (2026-11-13):**
1. **Languages:** Mongolian and English. **Default Mongolian**; the choice is remembered (Saleor's
   localStorage `locale`).
2. **The picker is Saleor's:** a minimal Account settings page (the signed-in user's staff details
   page) with the "Dashboard language" card, linked from the user menu's "Account Settings"
   (closes M1.1.7's open item).
3. **Translations:** Saleor's mn.json where it covers our messages; the lead drafts the rest, the
   owner reviews them.

**Proposed by the lead, approved by the owner (2026-11-13):**
4. **Minimal Account settings** = Saleor's URL `/staff/<id>` for the signed-in user only (another
   id → not found until staff pages exist); the title is the user's name; a read-only card with
   first name, last name and email (no editing, avatar or password change yet); the right sidebar
   has the "Dashboard language" card (Combobox with English and Монгол, page reload after a
   change, as Saleor). Language names in their own language ("Монгол"; Saleor shows "Mongolian").
5. **Extraction:** `@formatjs/cli` (new dev dependency, exact version) with Saleor's
   `extract-messages` script writes `apps/dashboard/locale/defaultMessages.json` (generated,
   committed, checked for drift like the GraphQL types); `locale/mn.json` is hand-edited (its
   Saleor-sourced entries noted in THIRD_PARTY_LICENSES.md).
6. **Coverage is a test:** a dashboard unit test fails when a message has no Mongolian entry, or
   mn.json has an entry for an unknown id. The Playwright golden path runs in English (it sets the
   `locale` item before loading the page), so its selectors stay as they are.

**Steps (each one commit, one report):**

| Step | What | Status |
|---|---|---|
| M11.1 | Locale infrastructure: Saleor's LocaleProvider (en, mn; default mn; localStorage; lazy mn.json; `<html lang>`), `extract-messages`, defaultMessages.json, an empty mn.json; e2e forced to English; tests | Done |
| M11.2 | Account settings page (decision 4) and the user menu's "Account Settings"; checked against Saleor's page | Done |
| M11.3 | Every visible string through react-intl (audit of hard-coded text, labels in TS objects, Macaw props); Saleor's ids where Saleor has the same text | Done |
| M11.4 | Mongolian: Saleor's entries copied, the rest drafted by the lead; the coverage test (decision 6) | Done |
| M11.5 | Owner review of the Mongolian (a side-by-side list English / Mongolian), corrections applied | Waiting on the owner: https://claude.ai/artifact/1T6fwP7u3WDM5tvAi278J5 |
| M11.6 | Dates, numbers and money formatted in the chosen locale (no hard-coded `en`); released to production (docs/deploy.md) | Done (released by M12's first deploy, 2026-11-14) |

- **Acceptance:** a first visit shows Mongolian; switching to English in Account settings sticks
  across reloads and logins; no screen shows an untranslated message in Mongolian; dates follow
  the language; CI green, golden path included; live on admin.dino-craft.lol.
- **Out of scope:** translating catalog content (product/category names, Saleor's Translations
  feature), API error messages (the dashboard shows its own per error code), other languages,
  editing the profile or password on Account settings, the storefront.
- **Status:** In progress since 2026-11-13; all decisions approved.
- **M11.1 result:** `components/Locale/Locale.tsx` is Saleor's provider for `en`/`mn` (default
  `mn`, localStorage `locale`, unknown values → `mn`, lazy `locale/mn.json`, `<html lang>`); unlike
  Saleor it renders nothing until the file is loaded (no English flash), and an untranslated
  message shows its English text. `@formatjs/cli` 6.18.2 + Saleor's formatter: `pnpm
  extract-messages` → `apps/dashboard/locale/defaultMessages.json` (398 messages), checked for
  drift by verify.sh and CI. Component tests start in English (`src/test/setup.ts`); the golden
  path sets `locale=en`. ProductBulkDeleteDialog keeps Saleor's `id={messages.x.id}` JSX, so the
  extractor warns about it (its messages come from messages.ts). 5 provider tests; 436 dashboard
  tests and the golden path pass.
- **M11.2 result:** `/staff/:id` (no permission, as Saleor) shows Account settings for the signed-in
  user, Not found for any other id; the user menu's first item is Saleor's "Account Settings".
  The page: Saleor's title (name, "Me" pill, Active), "My profile" (initials, name and email,
  read-only), the "Dashboard language" card (English / Монгол; save, then reload as Saleor). Checked
  side by side with Saleor's page in the browser; switching saved `en` and reloaded. Left out (no
  staff list or editing yet): the back link, savebar, password reset, navigation pins, extension
  widgets, metadata.
- **M11.3 result:** audited by source scan and by a pseudo-translation (every message wrapped in
  ⟦…⟧, each screen opened in Mongolian, untranslated text collected from the DOM and the canvas
  grids by eye). Now translated, beyond Saleor: the filter's field labels, condition names
  (is/in/lower/greater/between), Yes/No and its two validation errors (translated where shown; the
  URL keeps the English names), "(included)" on the order summary, the column picker, image tile
  and filter-row button labels, the toast region label, the browser tab title. New ids are
  formatjs's content hash (checked against Saleor's). 424 messages. Known gap: the Glide grid's
  own search box (⌘F: "Type to search"…) is English inside the library, as in Saleor. Dates and
  money are M11.6.
- **M11.4 result:** `locale/mn.json` translates all 425 messages: Saleor's Mongolian for 130 of them
  (17 corrected, e.g. typos, a Latin "e" inside a Cyrillic word, "Fulfillment status" as just "Status",
  "Customer Overview" as "rating", bulk-delete questions putting the count in the singular), the
  rest drafted by the lead. Terms: бүтээгдэхүүн, ангилал, харилцагч (customer; Saleor said
  хэрэглэгч), захиалга, биелүүлэх, хувилбар, агуулах, нөөц, төлбөр, буцаан олголт, гүйлгээ.
  Checked: every placeholder/plural/tag matches the English (ICU parse), no mixed-script words.
  `translations.test.ts` fails CI on a missing or unknown Mongolian entry (option (a), the lead's recommendation; the owner
  may switch to a report-only check); a removed entry was caught. At runtime an untranslated
  message still shows its English text.
- **M11.6 findings:** every date, number and money format already takes the locale from react-intl
  (`intl.formatDate`, the grid cells' `useIntl().locale`); nothing hard-codes `en`. But Chrome 157
  ships no Mongolian date/number data (`Intl.DateTimeFormat.supportedLocalesOf(["mn"])` is empty) and
  falls back to en-US, so in Chrome dates read "Thursday, November 12, 2026"; Safari and Firefox
  have the data. Numbers look the same either way (140,000); plural rules are fine. Fixed with the
  owner's OK (2026-11-14): `@formatjs/intl-datetimeformat` 7.9.0 (FormatJS's polyfill), loaded only
  in Mongolian and only where the browser lacks the data (`polyfillDateTimeFormat.ts`): `mn` data +
  the golden time zones, ~180 kB gzip as lazy chunks; the browser's own time zone is kept (the
  polyfill defaults to UTC). Checked in Chrome: "2026 оны 11-р сарын 12 14:03 (GMT+8)".

## Storefront programme (M15, M4): overview

Goal: a production-ready storefront that looks and behaves like Saleor's official storefront
("Paper", `../saleor-storefront`), running on our API. Requested by the owner on 2026-11-19, which
is the Phase 4 go (API and Admin confirmed complete; M11's translation review stays open and does
not block). **Plan approved by the owner on 2026-11-19**, including the AI team change.

### Owner decisions (2026-11-19)

1. **License:** amend ADR-0008. We adapt Paper's UI closely (markup, Tailwind classes, design
   tokens, component structure) under FSL-1.1-ALv2. Every adapted file gets an attribution
   header, and `THIRD_PARTY_LICENSES.md` gets the FSL text. The data layer, auth, cart and checkout
   logic are ours, because Paper's are tied to Saleor channels, JWT and app tokens. Paper's name,
   logo and "Paper sign" are not used (trademark): the shop name is used instead, as in the dashboard.
2. **API gaps built first (M15):** password reset, address book and account settings, collections,
   menus and pages. **Not built:** attributes. The PDP uses Paper's non-matrix buy box (a variant
   list), and listing filters are category, collection, price and sort.
3. **URLs and locales:** `/{locale}/…` with `mn` (default) and `en`; no channel segment
   (**changed by the owner on 2026-11-24: Mongolian only, no locale segment**, ADR-0015 amendment 10)
   (ADR-0005). UI strings use next-intl (`messages/{mn,en}.json`); catalog content is not
   translated.
4. **Payments:** the dummy gateway now, behind a small payment-provider registry like Paper's.
   A real gateway (e.g. QPay) is a later milestone, once the owner picks a provider.

### Architecture

ADR-0015 (written in M4.0, amended 2026-11-24) and ARCHITECTURE §10, the full storefront design.

### AI team for this programme (changes `docs/ai-workflow/`, done in M4.0)

The lead (Claude Code, Opus) owns architecture, ADRs, dependencies, briefs, the diff review,
`verify.sh`, commits and reports. Every diff is reviewed by the lead; there are no reviewer agents.

| Implementer | Runs on | Gets | Why |
|---|---|---|---|
| DeepSeek V4.1 Flash | OpenCode Go | M15: API, DB, dashboard | Wrote M1–M14 in this repo's conventions; cheapest |
| GLM-5.3 | OpenCode Go | Storefront UI pages adapted from Paper (catalog, PDP, home, account UI) | Strong frontend work, large context for reading Paper; cheaper than Sonnet |
| Claude Sonnet 5.5 | Claude Code subagent, own worktree | Scaffold and conventions, sessions and auth, cart, checkout logic, e2e, deploy | Security- and state-critical code where mistakes cost most |
| Claude Haiku 5.5 | Claude Code subagent | Mechanical, fully specified work: message catalogs, first-draft mn translations, SEO files, license headers | Fast and cheap for work without design choices |

- **Escalation:** a brief that fails review twice moves up one tier (Haiku → GLM-5.3 → Sonnet;
  DeepSeek → Sonnet).
- **Budgets:** when OpenCode Go runs out of funds, its briefs go to Sonnet, then to the lead. Limits
  are never raised (organization rule).
- **Parallelism:** at most two implementers at a time, each in its own worktree, with file lists
  that don't overlap. For example, M15 (DeepSeek) runs alongside M4.1–M4.3, which need no new API.
- **Guardrails:** the OpenCode implementer rule that denies `apps/storefront/**` is lifted.
  `spawn.sh` gets `--model` so it can start GLM-5.3 or DeepSeek. Claude subagents get the same
  `AGENTS.md` rules in their brief, and the lead checks their diff exactly like an OpenCode diff.

## M4 — Storefront (Paper-like, production ready)

Architecture: ARCHITECTURE §10 and ADR-0015 with its 2026-11-24 amendment, approved by the owner on
2026-11-24. Each step adapts the named Paper files and adds its own
strings to `messages/mn.json` (the storefront is Mongolian only, owner 2026-11-24), its route metadata (title, description,
canonical, `noindex` where §10.4 says) and its tests. The implementer is in brackets.

| Step | What | Needs | Status |
|---|---|---|---|
| M4.1a | App skeleton [Sonnet]: Next 16 + React 19, Paper's `brand.css`, Tailwind config and fonts (Mongolian Cyrillic checked), next-intl with one locale (`mn`), security headers in `proxy.ts`, root layout and the `(main)` / `(checkout)` group layouts with header and footer frames, Mongolian 404 and error pages, `global-error`, `env.ts` + `instrumentation.ts`, `/api/health`, `log.ts`, Vitest, root-`.env` loading, Turbo/CI wiring, `Dockerfile` target `storefront` | — | Done |
| M4.1b | Data kernel and codegen [Sonnet]: `src/lib/api` (`cachedQuery`, `sessionQuery`, `mutate`, `mutateWithResponse`; errors, timeout, retry, client IP, request id, logging), `cacheLife`/tag builder, codegen to `src/gql`, `format.ts` (money, dates), the shop name in the header as the first cached query, Biome import boundaries | M4.1a | Done |
| M4.2 | Catalog listing [GLM-5.3]: `ProductImage` atom, price, product card and grid, `/products`, `/categories/[slug]`, `/collections/[slug]`, filter bar (category, collection, price, sort), cursor pagination, skeletons (`src/ui/components/plp/`) | M4.1b | Done |
| M4.3 | Product page [GLM-5.3]: gallery and viewer, non-matrix buy box (`?variant=`), stock state, breadcrumbs, EditorJS renderer with sanitizer, JSON-LD (`src/ui/components/pdp/`); add-to-cart button present but not wired | M4.2 | Done |
| M4.4 | Home, navigation, CMS pages and search [GLM-5.3]: hero, featured collection, category tiles, `navbar` / `footer` menus (desktop mega menu, mobile menu), `/pages/[slug]`, search bar and `/search` | M4.2 | Done |
| M4.5 | Cart [Sonnet]: checkout cookie, add/update/remove actions with `refresh()`, cart button, drawer and `/cart` (`src/ui/components/cart/`), add-to-cart and quick-add wired | M4.3 | Done |
| M4.6 | Checkout [Sonnet logic, GLM-5.3 sections]: `flow.ts`, contact / shipping (Mongolian address form, saved addresses, delivery method) / payment (billing, provider registry with `dummy`), `placeOrder` with idempotency, `/order/[token]` (`src/checkout/`) | M4.5, M4.7 | Done |
| M4.7 | Auth [Sonnet]: session cookie, login (staff refused, cart merge), logout, sign-up, confirm account, reset and set password, `getCurrentUser`, safe redirects, user menu, client-IP forwarding proven against the API (`src/lib/auth/`, `src/ui/components/auth/`) | M4.1b | Done |
| M4.8 | Account [Sonnet; GLM planned, OpenCode out of funds]: auth-gated layout, overview, orders list and detail with timeline, addresses, settings (name, password) (`src/ui/components/account/`) | M4.7 | Done |
| M4.9 | Mongolian copy [Haiku]: audit for hard-coded strings, consistent terms across `messages/mn.json`, a list of every string for the owner's review | M4.2–M4.8 | Waiting on the owner's review: https://claude.ai/artifact/8mgognT6gPLgDig6TTaxNy |
| M4.10 | SEO and performance [Haiku, Sonnet if it needs code changes]: `sitemap.ts`, `robots.ts`, metadata and JSON-LD audit, Lighthouse on mobile ≥ 90 performance and accessibility on PLP and PDP | M4.2–M4.4 | Done |
| M4.11 | QA [Sonnet]: Playwright golden paths (a guest buys; a customer registers, confirms by email, buys and sees the order), axe on those pages, CI job; the lead compares screenshots side by side with Paper | M4.6, M4.8 | Done |
| M4.13 | Paper fidelity fixes [Sonnet; GLM planned, OpenCode out of funds], approved by the owner on 2026-11-25: PLP filter bar as Paper's pills (native popover and `<dialog>`, no new dependency), PDP (category above the title, description in a collapsible row hidden when empty, Paper's column widths), checkout's form column width, form fields with Paper's icons and a show-password button | M4.11 | Done |
| M4.12 | Deploy [Sonnet + lead]: arm64 standalone image, `storefront` Compose service (own env only, memory limit, health check), Caddy site block for `dino-craft.lol` and `www.`, DNS at Porkbun by the owner (the domain's DNS is Porkbun, not Route 53), `ALLOWED_CLIENT_HOSTS`, deploy workflow, `docs/deploy.md` | M4.11, M16.2–M16.4 (done) | Done (live 2026-11-26: https://dino-craft.lol; payments off until Wire, M16.5) |

**Order and parallel lanes** (at most two implementers, file lists that don't overlap):
M4.1a → M4.1b, then a UI lane (GLM: M4.2 → M4.3 → M4.4 → M4.8 → M4.6 sections) next to a logic lane
(Sonnet: M4.7 → M4.5 → M4.6 logic → M4.11 → M4.12); M4.9 and M4.10 (Haiku) after the UI lane.

**Owner decisions and actions for M4:**
- Payments at go-live (**decided by the owner on 2026-11-25**): the storefront does not go live on
  the dummy gateway, which marks orders as paid without taking money. M4.12 waits for a real
  payment gateway (its own milestone, once the owner picks a provider).
- Create the `featured-products` collection and fill the `navbar` and `footer` menus before M4.4
  is checked against real data (M15 open item).

**API follow-ups found while designing M4** (not in M4; each is a small API step if approved):
throttle `requestPasswordReset` and `accountRegister` per client IP (email flooding); put the
`/order/{token}` link in the order confirmation email so guests can return to their order.

**Done means:** every page above works against the real API, in Mongolian; e2e is
green in CI; the storefront never holds staff credentials; it is deployed and reachable on its
domain.

**Later, not in this programme:** a real payment gateway, attributes and the matrix variant picker,
multiple channels, analytics, on-demand cache revalidation.

## M16 — Real payments (Wire first, QPay direct later)

**Approved by the owner on 2026-11-26**: replace the dummy gateway with real money before the storefront goes
live (M4.12 waits for M16.1–M16.5). The owner applies to Wire now and to QPay officially after
deployment; QPay direct then replaces Wire, which sits between the shop and the banks. Research
and fees: the lead's comparison of 2026-11-25 (Wire "from 1%", no monthly fee, online onboarding
with DAN; Bonum 1% domestic as the fallback; UniPay rejected: 500,000₮ registration, no API docs).

Design (to be written into an ADR and ARCHITECTURE §10.9 in M16.1, before any code): a gateway
adapter behind the existing Saleor-style transaction API (`transactionInitialize` with a
`gatewayId`, transaction events), so a gateway is one API adapter plus one storefront registry
entry and switching gateways is configuration (`PAYMENT_PROVIDERS`). Card data never touches our
servers (hosted pages and QR only).

| Step | What | Needs | Status |
|---|---|---|---|
| M16.1 | ADR and design [lead]: ADR-0016 (Proposed) and ARCHITECTURE §10.9 | Wire's docs and dashboard (read 2026-11-26) | Done (ADR-0016 accepted 2026-11-26) |
| M16.2 | Async payment core [lead]: gateway adapter interface with the dummy gateway behind it, Saleor's new event types and `payment_gateway_event` (migration), `CHARGE_ACTION_REQUIRED` with `data.url`, validation before paying, automatic completion of paid checkouts and refund on failure (pg-boss), reconciliation job, refunds through the adapter, tests with a fake gateway | M16.1 | Done |
| M16.3 | Wire adapter [lead]: PaymentIntent (15 min) and checkout session, `/webhooks/wire` with `WirePayment-Signature` (HMAC-SHA256, 300 s) and re-read of the intent, refunds incl. `manual_required`, `Idempotency-Key` on every POST, config and secrets, Caddy/nginx path, a fake Wire server for tests | M16.2 | Done |
| M16.4 | Storefront [lead]: Wire in the provider registry, redirect to `data.url`, `/checkout/return` (pending / failed / redirect to the order), the dummy gateway off in production | M16.3 | Done |
| M16.5 | Dashboard, QA and go-live [lead]: transaction states and pending/manual refunds on the order page, e2e against the fake Wire server, secrets in Parameter Store, webhook endpoint created and verified, then the owner's small real payment and refund on production | M16.4, Wire API key | Code done; go-live waits on M4.12 (owner steps: docs/deploy.md "Payments: Wire") |
| M16.6 | QPay direct [lead]: QPay merchant API adapter (invoice, QR and bank-app deeplinks shown on our payment step, payment check by API because QPay's callback is unsigned), alongside Wire, then the owner decides whether to switch Wire off | M16.2, a signed QPay merchant contract | Draft |

**Who writes it:** the lead, end to end (owner, 2026-11-26: "payment is such an important feature"); no implementers in M16.

**Wire contract (signed by the owner on 2026-11-26, DAN e-signature):** a QPay (QuickQR) sub-merchant
contract with KKTT LLC (QPay) through wire.mn as the "customer system supplier" (ХСН). Facts
that shape M16: fees 1.0% domestic account (deducted at payment, paid out in real time to the
owner's own bank account), 1.0% domestic card (paid out next day), 3.0% international card, 2.0%
international account, plus VAT on fees; no refund clause (QR payments count as cash), so refunds
are likely manual until Wire says otherwise; transaction evidence and system logs kept 1 year
(§4.2.5: check CloudWatch retention); API keys confidential (§2.7: Secrets Manager); the
contract ends if Wire's partnership with QPay ends (§4.1.5), the reason for M16.6. QPay only:
no cards outside bank apps, no wallets.

**Wire account and API (read by the lead in the owner's dashboard and docs, 2026-11-26):** project
"Dino home store" is active with QPay on and one settlement account; no API key or webhook yet.
**No test mode**: only `sk_live_` keys (a `sk_test_` key gets `401 test_mode_unavailable`), so
tests use a fake Wire server and the final check is the owner's small real payment and refund.
Flow: create PaymentIntent (expires after 1 h by default, 5 min to 24 h) → checkout session
(hosted page, `success_url` / `cancel_url`) → `payment_intent.succeeded` webhook, re-read the
intent before fulfilling; `GET /v1/events` to catch up after downtime. Refunds:
`POST /v1/refunds` on a charge, full or partial; the status may be `manual_required` (Wire
operations complete it outside the API), `pending`, `succeeded` or `failed`. Webhook: one
endpoint per project, verified by a signed `endpoint.verification` ping, from IP
65.109.117.186. `Idempotency-Key` on every POST. No SDK needed: plain `fetch`.
**Owner decision before the first real payment:** the QPay channel is registered to the owner
as an individual, and Wire cannot change the business after payments are received; register the
company first if the shop should be paid as a company.

**Owner actions:** apply to Wire (done 2026-11-26) and send the lead its answers (fee per method, test mode,
refund API, payout timing, onboarding time); apply to QPay after the storefront is deployed;
optionally a bank's card e-commerce contract later for foreign Visa/Mastercard.

## M17 — Storefront redesign: Homely's own look

**Approved by the owner on 2026-11-27.** The live storefront looks like a template: Paper's grey
placeholder tokens, a text-only hero, grey category tiles, and products without photos or stock.
Goal: a shop with its own taste. That means a brand ("Homely"), real product photos, category
navigation that makes a deep tree (modelled on shoppy.mn) easy to use, and a visual language of
our own. Paper's page structure and flows stay (ADR-0008, amendment 2026-11-27). Checkout,
payment and auth logic don't change.

**Team** (`docs/ai-workflow/README.md`): the lead is design director. It owns the direction, the
design system, every spec, the visual review of every screenshot, and the Mongolian copy with the
owner. DeepSeek V4.1 Flash researches (`researcher`), builds (`implementer`) and tests (`tester`);
a brief that fails review twice goes to GLM-5.3, then Sonnet. Shared knowledge is in
`docs/design/`. Evidence for every UI step: `scripts/ai/shots.sh` before and after, at 390 and
1440 px.

**Branch:** the work lands on a `redesign` branch. It merges into `main`, which deploys, only when
the owner has approved a complete set, so production never shows half a redesign.

| Step | What | Status |
|---|---|---|
| M17.0 | Content and brand [owner]: the name "Homely" in the shop settings, consistent product photos (guide from M17.1), the category tree, category images (need an API field first, see M17.3), the `featured-products` collection, the `footer` menu (the `navbar` menu is not needed: navigation comes from the category tree, M17.3), stock | In progress |
| M17.1 | Research and direction [researcher, lead]: product photo research and a shooting guide for the owner; category navigation research; 2–3 design directions as private mockup pages (home, category navigation, product page); the owner picks one. Research done (`docs/design/research/`, 2026-11-27 and 2026-12-08); three directions drafted 2026-12-09 on a private design canvas; the owner chose **A, price first** (2026-12-09; `docs/design/brand.md`) | Done |
| M17.2 | Design system in code: `brand.css` tokens (colour, type with Mongolian Cyrillic, radius, spacing), fonts, buttons, inputs, cards, badges, header and footer; `docs/design/system.md` and `anti-patterns.md`. Done 2026-12-09 on `redesign`: Tailwind 4.3, shadcn/ui (`radix-nova`, `src/components/ui/`), direction A tokens and Onest, button and input sized for A, header with search, phone bottom bar, light footer, the two docs | Done |
| M17.3 | Category navigation, built from the published category tree, not the `navbar` menu (owner, 2026-12-09): empty categories hidden, biggest first, counts shown. Done 2026-12-09 on `redesign`: the tree loader (M17.3a); the desktop menu, top-level categories with a panel each, hover delay, current scope (b); the phone Ангилал screen at `/categories` from mockup A, linked from the bottom bar and the tablet header, replacing the menu dialog (c); category pages with breadcrumbs, title and subcategory tiles instead of the 340 px band, and home category tiles as text tiles (d). Category photos need an API field first (Saleor's `Category.backgroundImage`): not planned | Done |
| M17.4 | Home, from mockup A. Done 2026-12-09 on `redesign`: the API's public `Shop.availableShippingMethods` (M17.4a); the welcome hero deleted, the shop's name a visually hidden `h1`, product sections: the `featured-products` collection when it exists, then the 8 newest products (b); a delivery strip, "Улаанбаатар хотод хүргэлттэй" with the cheapest price from the API (owner, 2026-12-09), and chips for the 10 biggest leaf categories (c). Product cards are still Paper's until M17.5 | Done |
| M17.5 | Product list and product card. Done 2026-12-09 on `redesign`: prices "5,000₮" and starting prices "30,000₮-өөс" (owner, mockup A; M17.5a); the price-first card: square well with "Зураг байхгүй" when there is no photo (84 of production's 92 products), the price in bold above a two-line name, one full-width button ("Сагсанд хийх", an outline "Хувилбар сонгох" for several variants (owner), or a disabled "Дууссан"), five columns from xl (b); `/products` and collections without the decorative band, the filter bar sticking under the header at every width with 44 px controls, the phone sheet on tokens, outline pagination (c). The filter's category list still shows empty categories | Done |
| M17.6 | Product page, from mockup A. Done 2026-12-09 on `redesign`: without a photo a short band (160 px, 256 px from md) instead of a screen-filling well (anti-pattern #5), photos square; the price first and largest, then the name and a plain category link; a box with the delivery price from the API and the stock; green variant chips; no secure-checkout row (M17.6a); on phones an always-visible buy bar (price and "Сагсанд хийх") replaces the tab bar on product pages, the header stays (owner; b); "Төстэй бараа": up to ten products from the same category, cards without buttons, a sideways row on phones and five columns from lg (c) | Done |
| M17.7 | Cart, checkout, account and sign-in: looks only, logic untouched. Done 2026-12-09 on `redesign`, no mockups, one checklist (`.ai/briefs/m17-7-checklist.md`, the lasting rules now in system.md §2 and §7): the cart page, drawer and header cart button with square icon thumbnails, bold amounts, 44 px stepper and remove, a green count (a); checkout steps, links, selections and native radios in green, the summary on LineThumbnail, a green success check on the confirmation (b); sign-in and account pages with green links, the current account tab in green, orders and addresses on 14 px text and the corner lock, one green button where a view has two forms (c). The phone account tab "Нийтлэг мэдээлэл" is still cut off (before M17.7 too) | Done |
| M17.8 | Design QA and merge: tester journeys with the design checklist, axe, Lighthouse, the M4.10 follow-ups (footer contrast, card heading order and link labels, PDP mobile LCP), the owner's review, merge to `main` | In progress |
| M17.8a | Measure [tester, lead]: the tester walks J1–J7 in the QA environment with a design checklist at 390 and 1440 px; the lead runs `pnpm e2e` (axe on every golden path) and Lighthouse on mobile (home, `/products`, a category, a product page with and without a photo, the cart); one findings list. Done 2026-12-10: journeys J1–J7 39 of 39 passed (`.ai/test-reports/2026-12-10-0012.md`); axe no violations on 21 page checks; Lighthouse accessibility 100 and performance 89–93 (medians) on all six pages, simulated LCP 3.1–3.3 s everywhere but 2.1–2.4 s with real throttling, so not the photo path; real findings below; the many-green-buttons grid (M17.5b) and the regular-weight summary rows are intended, now written in system.md | Done |
| M17.8b | Layout and tokens [implementer]: the cart page's footer shift (CLS 0.13 in 2 of 3 runs: the skeleton and the empty cart differ in height); the unused `inverse` tokens removed. The M4.10 accessibility notes need nothing: axe and Lighthouse pass. Done 2026-12-10: the cart page's section is at least one screen tall in the skeleton and the content (CLS 0 in 5 of 5 runs, accessibility 100, performance median 92); the four tokens deleted | Done |
| M17.8c | Design fixes [implementer]: the account pages on phones: the tab "Нийтлэг мэдээлэл" cut off (M17.7) and two 36 px controls on the address book (c1); country names in Mongolian ("Монгол", not the API's "Mongolia"), the not-found page without its "404" badge, the filter's category list without empty categories (M17.5; c2). Done 2026-12-10 (c1, c2), checked signed in by the lead on the QA production build. Found in the lead's review: checkout's radios are blue, because `@tailwindcss/forms` (from Paper) draws them and every field's focus in its own blue-600; `globals.css` now sets them to the green (c3) | Done |
| M17.8d | Product page mobile LCP [owner's decision]: measured in M17.8a, the photo is a 9 KB preloaded WebP with high priority (the thumbnail redirect costs about 0.5 s once per size); Lighthouse's simulation puts 88 KB of fonts and 187 KB of JS on every page's LCP path. Accept as measured, or cut page weight. Accepted as measured, no code (owner, 2026-12-10): with real throttling LCP 2.1–2.4 s and performance 95–97 | Done |
| M17.8e | The owner's review: screenshots of every page at 390 and 1440 px, the owner's comments fixed. Done 2026-12-23: the owner found direction A boring and asked for a new look; built on `ai/weightless` (from `redesign`) and approved: Sentry's colours, floating 3D objects, the hantesi logo and the slogan (`docs/design/weightless.md`, `brand.md`) | Done |
| M17.8f | Merge: `main` into `redesign` (the M20 commits), `verify.sh` and `pnpm e2e`, then `redesign` into `main`; pushing deploys production, so only on the owner's word. The owner asked to go live on 2026-12-23; released from `ai/weightless` by pull request, without the unpushed M20.5–M20.6 commits | In progress |

Each step from M17.2 on needs the owner's approval, given once the direction is chosen.

## M21 — Storefront direction C: facts first (later)

**Owner, 2026-12-09:** ship direction A now (M17); move to direction C ("facts first", Coolblue
and AO style) once the catalog has many products with photos. Not started: the owner gives the
go-ahead and approves each step. The three directions: `docs/design/directions.md`.

Because M17 builds the shop on tokens and shadcn/ui primitives, the switch is a token swap plus new
card and product-page parts, not another rebuild. What C needs that A doesn't:

- **Product specs as data.** The API has no product attributes today. Saleor's product types and
  attributes are the reference (`../saleor-core/saleor/attribute/`); an ADR comes first.
- **Specs and a one-line reason entered** for each product (owner), best sellers first.
- **Photos** for most products (owner's trigger; photo guide `docs/design/photography.md`).

| Step | What | Status |
|---|---|---|
| M21.1 | Product attributes [lead + implementer]: ADR, DB, API (dashboard and storefront), dashboard pages matching Saleor; the 2–3 key facts per category chosen with the owner | Draft |
| M21.2 | Direction C tokens: Inter with Roboto Condensed for figures, navy header, one orange for actions, corners 8 | Draft |
| M21.3 | Product card with fact chips; product page with "Гол үзүүлэлт" and "Яагаад энийг?"; no empty chips when a product has no specs | Draft |
| M21.4 | Compare similar products | Draft |
| M21.5 | Grouped one-screen category menu | Draft |
| M21.6 | Design QA and merge, as M17.8 | Draft |

## M20 — Owner assistant: OpenClaw on OpenCode Go

**Approved by the owner on 2026-12-09. Runs before M18** (owner, 2026-12-09). A personal AI assistant for the owner only, always on, in a chat app on the
owner's phone: "how many orders today?", "what is unpaid or not shipped?", "what is low on stock?",
"find order 1042". It runs on OpenClaw (self-hosted gateway, MIT, v2026.12.5) with the OpenCode
Go subscription. Research: `.ai/research/r-openclaw.md` (2026-12-09, key claims re-checked by the
lead). Why the customer bot (M18) is not built this way: OpenCode Go's terms allow only "your own
internal use, and not on behalf of or for the benefit of any third party" and ban auto-responders;
OpenClaw states "Not supported: one shared gateway/agent used by mutually untrusted or adversarial
users", and has no official Messenger channel. The owner talking to a private assistant is the case
both are made for.

**Design** (written into an ADR and an ARCHITECTURE section in M20.1, before any code):
- **API access, the Saleor way:** Saleor's `App` and `AppToken` (`../saleor-core/saleor/app/models.py`):
  an app with permissions from `PermissionEnum`, tokens stored hashed with only `token_last_4`
  kept, sent as `Authorization: Bearer`. GraphQL: `appCreate`, `appTokenCreate`, `appTokenDelete`,
  `appDelete`, `apps`, `app`. No staff password is ever stored in the assistant.
- **Read-only by construction:** a small MCP server `apps/assistant-mcp` (stdio, started by
  OpenClaw) that holds the app token and runs only fixed GraphQL queries, typed from
  `schema.graphql`. Tools (about 6): `sales_summary` (orders and totals for a date range, sums with
  `@commerce/contracts`), `orders_needing_action` (unpaid, unfulfilled), `get_order` (by number),
  `low_stock` (threshold), `search_products` (price, stock per warehouse), `get_customer_orders`.
  No mutation exists in it, so a confused or tricked model can't change anything. Write actions
  (mark as paid, fulfil) are a later milestone, each with an explicit confirm step.
- **OpenClaw locked down:** one agent; `tools.profile: "messaging"` plus our MCP server through
  `tools.gatewayPolicy` (concrete tool names); no `exec`, files, web, browser or ClawHub skills;
  the chat channel's `dmPolicy: "allowlist"` with only the owner's account; gateway bound to
  loopback; `openclaw security audit` clean; the version pinned and updated deliberately after
  reading the release notes (security fixes ship most weeks).
- **Model:** `opencode-go/deepseek-v4.1-flash`. It shares the Go allowance with the AI team's
  implementers and researchers (5-hour cap 20 %, weekly cap 50 % of the monthly allowance; not
  topped up when it runs out). Replies only when the owner writes: no scheduled reports, because
  Go's terms also ban "processes that run or are activated while you are not logged into the
  Services" (accepted by the owner, 2026-12-09).
- **Secrets:** the OpenCode key, the chat bot token and the app token live only on the host, in the
  OpenClaw state directory or the deploy's secret store, never in prompts or the repo.

| Step | What | Needs | Status |
|---|---|---|---|
| M20.0 | Owner setup [owner, lead guides]: the Telegram bot (BotFather) and the owner's Telegram user id for the allowlist; OpenClaw installed on the Mac (Node 24+) | — | Done |
| M20.1 | ADR and design [lead]: the decisions above, ARCHITECTURE section, the tool list with the exact GraphQL documents, the OpenClaw config file | M20.0 | Done (ADR-0017 accepted 2026-12-09) |
| M20.2a | Apps and app tokens in the API [implementer]: migration (`app`, `app_permission`, `app_token`), `MANAGE_APPS`, `apps`/`app`/`appCreate`/`appUpdate`/`appDelete`/`appTokenCreate`/`appTokenDelete` with Saleor's names, the app requestor in `Context`, `hasPermission`, query-only app requests, tests on the real DB, `schema:print` (ADR-0017 §1–3) | M20.1 | Done |
| M20.2b | Order filters [implementer]: `OrderWhereInput.createdAt` (`DateTimeRangeInput`) and `chargeStatus` (`OrderChargeStatusEnumFilterInput`), Saleor's names, tests, `schema:print` (ADR-0017 §4) | M20.1 | Done |
| M20.3 | Dashboard: apps and tokens [implementer]: create an app with permissions, create a token (shown once), delete, matching Saleor Dashboard's local apps pages; codegen, messages | M20.2a | Done |
| M20.4 | Assistant MCP server [lead, owner 2026-12-09: no Saleor reference, the lead writes it]: `apps/assistant-mcp`, six read-only tools, 21 unit tests (fake API, in-memory MCP client) and a live stdio run of every tool against the local API with a real app token; dependencies `@modelcontextprotocol/sdk` 1.32.2 and `zod` 4.6.7 (the SDK's own, needed for `McpServer` tool schemas) | M20.2a, M20.2b | Done |
| M20.5 | OpenClaw on the owner's Mac [lead]: installed as a launchd service (`openclaw gateway install`), the locked config, the Telegram channel, the MCP server pointed at the production API with the app token, a backup of the state directory, `docs/assistant.md` (start, stop, update, revoke the token); memory use measured for M20.7 | M20.3, M20.4 deployed | Done (2026-12-09: live on the Mac, `docs/assistant.md`; memory 0.5–0.8 GB RSS, input for M20.7) |
| M20.6 | Go-live [owner + lead]: a week of real use, the questions it got wrong fixed in tool descriptions, Go usage checked against the allowance | M20.5 | In progress (week of real use from 2026-12-09) |
| M20.7 | Move to the production server [lead], later, when the owner asks: OpenClaw as its own Compose service on the EC2 instance, on its own Docker network (not the one Postgres is on), reaching the API only through its public HTTPS URL, blocked from the instance metadata service so it can't use the instance role (S3, Parameter Store), secrets in Parameter Store, state on the instance's disk inside the existing backup, `/readyz` checked. Only if M20.5's measured memory fits next to the shop on the `t4g.small`; otherwise a separate small instance, because changing the instance type replaces the disk and Postgres with it (docs/deploy.md) | M20.6, owner | To do |

**Owner decisions (2026-12-09):** first on the owner's Mac (off while the Mac sleeps), later on the
production server (M20.7); Telegram; the shared Go allowance and answers only when asked are
accepted; answers in the language the owner writes in; `@modelcontextprotocol/sdk` approved for
M20.4.

**Done means:** the owner asks in the chat app and gets correct numbers from live data within a
minute, at any hour; nobody else can talk to it; it can't change any data; the token can be
revoked from the dashboard in one click.

## M18 — Facebook and Instagram: catalog, ads and an AI reply bot

**Draft, written by the lead at the owner's request on 2026-12-01; not approved.** In Mongolia
customers find shops on Facebook, and the owner already has a Facebook Page. Goal: Facebook (and
later Instagram) sends people to our storefront. The products appear in a Meta catalog that
updates itself, and an AI assistant answers product questions in Messenger and in post comments
from live catalog data. The owner can step into any conversation at any time. Payment stays on our
storefront: Meta ended checkout inside Facebook and Instagram on 2025-09-04 and now sends buyers
to the seller's own website (notice on Meta's commerce "Seller Integration" guide, read
2026-12-01). Whether Shops and product tags in posts are offered to a Mongolian Page is
unconfirmed; M18.0 checks it in Commerce Manager.

**Design** (written into ADR-0018 and an ARCHITECTURE section in M18.3, before any bot code):
- **Intake:** a new API module `apps/api/src/modules/meta/`. It adds `GET /webhooks/meta` (Meta's
  verify-token challenge) and `POST /webhooks/meta` (the `X-Hub-Signature-256` HMAC-SHA256 over
  the raw body, checked against the app secret) to `webhookRoute.ts`, next to Wire. It answers
  200 at once, stores the event once (deduplicated by message or comment id) and queues a
  pg-boss job. Nothing slow runs inside the request.
- **Bot job (worker):** an AI model with read-only tools only: search products; price and stock
  of a variant in the channel; product link; delivery methods and prices; the shop's FAQ text from
  the dashboard; order status, but only after the order number and the phone or email match.
  It replies through Meta's Send API, as a public comment reply, or as a private reply (one DM to a
  commenter, within 7 days). It answers only from tool results: no invented prices, discounts or
  delivery dates. When unsure, it hands over to the owner.
- **Owner and bot together:** Meta's Conversation Routing (which replaced the Handover Protocol).
  When a person replies from the Page's inbox (Meta Business Suite), Meta sends an echo that
  doesn't carry our app id, and the bot goes quiet in that conversation for a set time (default
  12 h). The bot hands over by itself for complaints, custom or bulk orders, payment problems,
  low confidence, or when asked for a person, and the owner gets an email through the existing
  outbox. The owner keeps using Business Suite on the phone; no inbox is built in our dashboard.
- **Guardrails:** the bot says it's an automated assistant, has a per-customer rate limit, logs
  Meta ids rather than message text, keeps conversations only for a set period (decided in
  M18.3), and has an on/off switch in the dashboard that takes effect at once.
- **Secrets:** the Meta app secret, a long-lived Page token (system user) and the verify token go
  in the deploy's secret store like Wire's key (docs/deploy.md). The AI provider's key goes there
  too.

| Step | What | Needs | Status |
|---|---|---|---|
| M18.0 | Meta setup without code [owner, lead guides]: "Shop now" button and website on the Page, `m.me` link, Business Suite with keyword auto-replies as a stopgap, a Meta Business portfolio, business verification, a Meta developer app, a check in Commerce Manager of whether catalogs and Shops are offered for a Mongolian Page, and a privacy policy and data-deletion page as CMS pages (M15) | — | Draft |
| M18.1 | Product feed [implementer]: public `GET /feeds/meta.csv` from products that are published and visible in the channel: one row per variant (`id`, `item_group_id` = product, `title`, plain-text `description` from EditorJS, `availability` from stock, `condition`, `price` as `12000 MNT` via `@commerce/contracts`, `link`, `image_link`, `brand`). It is cached and tested. It needs a new storefront-URL setting in the API config (today email links take their URL from the client). The owner connects it in Commerce Manager as a scheduled fetch | M18.0 | Draft |
| M18.2 | Meta Pixel and Conversions API [Sonnet]: Pixel in the storefront (`ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`), CSP in `proxy.ts` updated, `Purchase` also sent from the API when an order is paid (outbox job) with a shared `event_id` so Meta counts it once, a privacy notice. Only if the owner wants ads (decision 3) | M18.1, M16.5 live | Draft |
| M18.3 | Bot ADR and design [lead]: ADR-0018 (Proposed) and an ARCHITECTURE section: tables (events for dedupe, conversation state: page-scoped user id, bot paused until, handed over), tools, prompt in Mongolian, hand-over rules, the Meta permission list checked against Meta's docs (expected: `pages_messaging`, `pages_manage_metadata`, `pages_read_engagement`, `pages_read_user_content`, `pages_manage_engagement`, Human Agent), retention, cost limits | M18.0, decision 2 | Draft |
| M18.4 | Webhook intake [lead]: the routes, signature check, dedupe, the job queue, the migration, tests against a fake Meta server (bad signature, replay, duplicate, oversize body) | M18.3 | Draft |
| M18.5 | Messenger replies [lead or Sonnet]: the bot job, the tools over the catalog, inventory, shipping and order modules' `index.ts`, the Send API client (plain `fetch`), the 24-hour window respected, an evaluation set of about 50 Mongolian customer questions (tests with a fake model, plus a script for a live run the lead reviews) | M18.4 | Draft |
| M18.6 | Comment replies [Sonnet]: the Page `feed` webhook; on our own posts only, one public reply and an optional private reply per comment; skip the Page's own comments, spam and angry comments (handed to the owner) | M18.5 | Draft |
| M18.7 | Owner takeover and settings [Sonnet; dashboard page matching Saleor's settings pages]: Conversation Routing, pause on a human echo, hand-over with the owner's email, a dashboard page: bot on/off, comment replies on/off, pause length, the shop's FAQ and delivery text the bot may quote | M18.5 | Draft |
| M18.8 | App Review and go-live [lead + owner]: the screencast and permission requests, business verification done, live test on the real Page, CloudWatch alarms (webhook failures, AI errors, reply latency), `docs/deploy.md` | M18.6, M18.7 | Draft |
| M18.9 | Instagram [Sonnet], later: the same bot for Instagram DMs and comments (same Meta API, its own permissions) | M18.8 | Draft |

**Owner decisions before approval:**
1. When it starts: after M17 merges, in parallel with M17 (it touches the API and dashboard, and
   M17 the storefront), or after payments go live (M16.5). Catalog ads that lead to a shop that
   can't take payment are wasted money, so M18.2 waits for M16.5 in any case.
2. AI provider and monthly budget. It's a new vendor and secret: the Anthropic API directly, or
   Amazon Bedrock in our AWS account (check that the model is offered in ap-northeast-2). A small,
   fast model is enough for these replies.
3. Ads: whether to run Meta catalog ads at all. If not, M18.2 is dropped and the storefront stays
   free of third-party scripts.
4. Business verification: as the company or as the individual (same question as Wire's
   registration in M16).
5. What the bot must never answer and always hand over (for example price negotiation, wholesale,
   returns), and whether conversation text is kept and for how long.

**Done means:** the catalog on Meta follows the dashboard without manual work; a customer who
asks in Messenger or under a post gets a correct Mongolian answer with live price, stock and a
link within a minute; the owner can take over any conversation from Business Suite and the bot
stays out of it; Meta's App Review passed; alarms in place.

## M19 — Store and chat sales: hidden-online products, order source, counter checkout with barcodes

**Draft, written by the lead at the owner's request on 2026-12-01; not approved.** The shop
sells in three places: the wholesale shop (walk-in buyers, often in bulk), Facebook and Instagram
chats, and the online store. Today `product.isPublished` means both "shown on dino-craft.lol" and
"can be sold": staff orders refuse unpublished products (`orders/draftLines.ts`,
`orders/draftComplete.ts`), so a product without photos can't be hidden online and still be sold
in the shop. Adding lines one by one in "Create order" is too slow at the counter. Wholesale
prices are out of scope (owner, 2026-12-01: built when really needed; that's Saleor channels,
ADR-0005's extension point).

**Design** (written into a new ADR and ARCHITECTURE §4's deviations table in M19.0):
- **Published = shown online.** The storefront and checkout keep refusing unpublished products;
  staff orders accept any product. Saleor requires the product to be published in the draft's
  channel; Shopify's draft orders take any active product. We follow Shopify here because we have
  one channel.
- **Order source:** a new `Order.source` (`ONLINE`, `STORE`, `FACEBOOK`, `INSTAGRAM`, `PHONE`,
  `OTHER`). Checkout completion sets `ONLINE`; staff choose it on a draft (default `STORE`). The
  order list shows and filters by it. Not Saleor's `origin` (how an order was made), and not named
  `channel`, so real channels can come later without a clash.
- **Staff orders without an email:** a walk-in buyer may give nothing, a chat buyer only a phone.
  The CHECK that a finalized order has `user_email` applies to `ONLINE` orders only; no
  confirmation email is sent without an email.
- **SKU required (owner, 2026-12-02):** every variant has an SKU: uppercase letters, digits and
  `-`, no spaces or `#`, one per variant (for example `WGSISL105EU-WHT`). Saleor's SKU is
  optional. The API refuses a create or update without one (`REQUIRED`); the variant list gets a
  "no SKU" filter so the owner fills the existing ones; once none is left, a migration makes the
  column `NOT NULL`.
- **Barcode field (owner, 2026-12-02):** a variant's optional `barcode`, the maker's code printed on
  the box (EAN-13, EAN-8, UPC-A, GTIN-14: digits with a valid check digit), unique. Shopify has
  one; Saleor doesn't. The Meta feed (M18.1) can send it as `gtin`.
- **Scanning:** a scan matches a variant's `barcode`, then its SKU; the API refuses an SKU equal to
  another variant's barcode and the reverse, so a scan always means one variant. Our own labels
  are Code 128 of the SKU (letters, digits and `-`), printed for items without a maker's barcode.
  Scanner: a USB 2D scanner (owner, 2026-12-02); it types the code and Enter like a keyboard,
  needs no driver, and also reads QR codes and phone screens. The scan field reads physical key
  codes (`KeyboardEvent.code`), not typed characters, so a Mongolian Cyrillic keyboard layout
  can't turn `WGS` into Cyrillic letters. Camera scanning is left out (a later step if wanted).
- **Counter sale:** a dashboard page built only on existing mutations: the first scan creates a
  draft (`STORE`), each scan adds the variant or adds 1 to its line, and "Complete sale"
  finalizes, marks as paid with the payment method as the reference (cash, card terminal or bank
  transfer; QPay invoices when M16 brings them), and fulfils at once (the buyer leaves with the
  goods). Saleor has no such page; the lead shows a mock-up first.
- **Not in M19:** wholesale price lists, e-barimt (VAT receipts; the owner checks with the
  accountant what the shop must issue), cash drawer and shift totals, offline sales.

| Step | What | Needs | Status |
|---|---|---|---|
| M19.0 | ADR and design [lead]: the decisions above, the deviations table, the counter page mock-up for the owner | M18 done | Draft |
| M19.1 | Staff orders accept unpublished products [implementer]: `draftLines.ts` and `draftComplete.ts` drop the publish check, checkout keeps it, tests both ways | M19.0 | Draft |
| M19.2 | Order source [implementer]: migration (column, `ONLINE` for existing checkout orders and `STORE` for existing drafts and staff orders), `Order.source`, the draft input, the order list column and filter, `schema:print`, codegen | M19.0 | Draft |
| M19.3 | Staff orders without an email [implementer]: migration for the CHECK, `draftOrderComplete` no longer `REQUIRED` for non-online orders, a phone on the draft, no confirmation email without an email, tests | M19.2 | Draft |
| M19.4 | Dashboard wording [implementer]: the product's publish toggle reads "Shown on online store", a warning when a published product has no media | M19.1 | Draft |
| M19.5 | SKU and barcode on variants [implementer]: migration (`barcode` column, unique), SKU `REQUIRED` and its format, barcode check digit, the SKU-barcode clash check, both fields on the variant page and the Variants grid, the "no SKU" filter, `productVariant(barcode:)` lookup, tests | M19.0 | Draft |
| M19.6 | Scan on the draft order page [Sonnet]: the scan field (physical key codes, Enter ends a scan, an unknown code shown clearly), lookup by barcode then SKU, add or add 1 | M19.1, M19.5 | Draft |
| M19.7 | Counter sale page [Sonnet]: as designed, receipt from the existing order print view | M19.3, M19.6 | Draft |
| M19.8 | Barcode labels [implementer]: print Code 128 labels of SKUs from the variant page and for selected products, sized for the owner's label printer (a new dependency for the barcode drawing, the owner approves it) | M19.5, decision 1 | Draft |
| M19.9 | Golden path and release [lead]: a Playwright path (hidden product sold at the counter by scanning a barcode and an SKU, an online checkout still refusing it), deploy, a real-scanner check by the owner, then the `NOT NULL` migration on SKU once the owner has filled every one | M19.7, M19.8 | Draft |

**Owner decisions (2026-12-02):** a `barcode` field; a USB scanner; payment method at the counter
is a simple choice for now; M19 starts after M18; the SKU rule above, SKU required.

**Still open:**
1. The label printer and label size (needed by M19.8 only).

**Done means:** a product without photos is hidden on dino-craft.lol but can be sold in the shop
and through chats; every order shows where it came from; a walk-in sale of several items takes
one scan per item and one click to finish, with stock taken off at once.
