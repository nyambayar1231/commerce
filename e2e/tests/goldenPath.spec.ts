import { type APIRequestContext, expect, type Page, test } from "@playwright/test";
import { API_URL, DASHBOARD_URL, STAFF_EMAIL, STAFF_PASSWORD } from "../env.ts";

// The golden path (PLAN M9.7, ARCHITECTURE §11): staff creates a published product with stock in
// the dashboard → a customer buys it through the GraphQL API (the storefront is M4) → staff finds
// the order in the dashboard and fulfils it, then prints it. M13: staff creates an order by hand
// (a draft: products, customer; no addresses or shipping), finalizes and fulfils it. The steps share
// state, so they run in order.
test.describe.configure({ mode: "serial" });

const PRODUCT = `E2E Hoodie ${Date.now()}`;
const SKU = `E2E-${Date.now()}`;
const PRICE = 45000;
let page: Page;
let productUrl = "";
let variantId = "";
let orderId = "";
let orderNumber = "";

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage();
  // The dashboard defaults to Mongolian (PLAN M11); these selectors are the English texts.
  await page.addInitScript(() => localStorage.setItem("locale", "en"));
});

test.afterAll(async () => {
  await page.close();
});

/** A GraphQL request as the storefront would send it (anonymous, with Yoga's CSRF header). */
async function gql<T>(request: APIRequestContext, query: string, variables: object): Promise<T> {
  const response = await request.post(API_URL, {
    headers: { "content-type": "application/json", origin: DASHBOARD_URL },
    data: { query, variables },
  });
  expect(response.ok()).toBe(true);
  const body = (await response.json()) as { data?: T; errors?: unknown };
  expect(body.errors).toBeUndefined();
  return body.data as T;
}

test("staff logs in", async () => {
  await page.goto("/");
  await page.getByLabel("Email address").fill(STAFF_EMAIL);
  await page.getByTestId("password").fill(STAFF_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(STAFF_EMAIL)).toBeVisible();
});

test("staff creates a product with a category", async () => {
  await page.goto("/products");
  await page.getByRole("button", { name: "Create Product" }).click();
  const dialog = page.getByTestId("create-product-dialog");
  await dialog.getByTestId("product-name-input").fill(PRODUCT);
  await dialog.getByRole("combobox", { name: "Category" }).fill("Гутал");
  await page.getByRole("option", { name: "Гутал", exact: true }).click();
  await dialog.getByTestId("product-price-input").fill(String(PRICE));
  // The create dialog defaults to wholesale-only; tick Online so the storefront can buy it.
  await dialog.getByRole("checkbox", { name: "Online store" }).click();
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page).toHaveURL(/\/products\/[^/?]+/);
  await expect(page.getByTestId("product-variants")).toBeVisible();
  productUrl = page.url();
});

test("staff adds a variant with a price and stock", async () => {
  await page.getByTestId("button-add-variant").click();
  await expect(page).toHaveURL(/\/variant\/add/);
  // The URL changes before the variant page renders, and until then the product page's own "Name"
  // field is still there: target the variant page's input so the name can't land in the old form.
  await page.getByTestId("variant-name-input").fill("One size");
  await page.getByRole("textbox", { name: "Price MNT" }).fill(String(PRICE));
  await page.getByRole("textbox", { name: "SKU (Stock Keeping Unit)" }).fill(SKU);
  await page.getByRole("button", { name: "Assign Warehouses" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("checkbox").first().check();
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await page
    .getByTestId("stock-input")
    .locator("input")
    .or(page.getByTestId("stock-input"))
    .first()
    .fill("5");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/variant\/(?!add)[^/?]+/);
  variantId = decodeURIComponent(/\/variant\/([^/?]+)/.exec(page.url())?.[1] ?? "");
  expect(variantId).not.toBe("");
});

test("staff sees the product is already published", async () => {
  await page.goto(productUrl);
  // Creating it with a category, a price and Online ticked published it; toggling Online here
  // would hide it from the website.
  const availability = page.getByTestId("availability-card");
  await expect(availability).toContainText("Sales channels");
  await expect(availability).toContainText("Online store");
  await expect(availability).toContainText("Wholesale store");
  await expect(availability).toContainText("since");
  await expect(availability).not.toContainText("Customers can't see this product on the website.");
});

test("a customer buys it through the API", async ({ request }) => {
  const product = await gql<{ products: { edges: { node: { name: string } }[] } }>(
    request,
    "query ($s: String) { products(first: 5, search: $s) { edges { node { name } } } }",
    { s: PRODUCT },
  );
  // Anonymous callers see only published products.
  expect(product.products.edges.map((e) => e.node.name)).toEqual([PRODUCT]);

  const created = await gql<{
    checkoutCreate: {
      checkout: { id: string; shippingMethods: { id: string }[] };
      errors: unknown[];
    };
  }>(
    request,
    `mutation ($input: CheckoutCreateInput!) {
      checkoutCreate(input: $input) { checkout { id shippingMethods { id } } errors { field code } }
    }`,
    { input: { email: "e2e-buyer@example.com", lines: [{ variantId, quantity: 2 }] } },
  );
  expect(created.checkoutCreate.errors).toEqual([]);
  const { id, shippingMethods } = created.checkoutCreate.checkout;
  const address = {
    firstName: "Bat",
    lastName: "Dorj",
    streetAddress1: "Peace Ave 1",
    city: "Ulaanbaatar",
    country: "MN",
  };
  await gql(
    request,
    `mutation ($id: ID!, $a: AddressInput!, $m: ID) {
      s: checkoutShippingAddressUpdate(id: $id, shippingAddress: $a) { errors { code } }
      b: checkoutBillingAddressUpdate(id: $id, billingAddress: $a) { errors { code } }
      d: checkoutDeliveryMethodUpdate(id: $id, deliveryMethodId: $m) { errors { code } }
    }`,
    { id, a: address, m: shippingMethods[0]?.id },
  );
  await gql(
    request,
    `mutation ($id: ID!) {
      transactionInitialize(id: $id, paymentGateway: { id: "saleor.io.dummy-payment-app" }) { errors { code } }
    }`,
    { id },
  );
  const placed = await gql<{
    checkoutComplete: { order: { id: string; number: string } | null; errors: unknown[] };
  }>(
    request,
    "mutation ($id: ID!) { checkoutComplete(id: $id) { order { id number } errors { field code } } }",
    { id },
  );
  expect(placed.checkoutComplete.errors).toEqual([]);
  orderId = placed.checkoutComplete.order?.id ?? "";
  orderNumber = placed.checkoutComplete.order?.number ?? "";
  expect(orderNumber).not.toBe("");
});

test("staff finds the order and fulfils it", async () => {
  // The order list is a canvas datagrid (Saleor's Glide grid) with no row text to click, so the
  // order page is opened by its URL, as a row click would.
  await page.goto(`/orders/${encodeURIComponent(orderId)}`);
  await expect(page.getByText(`#${orderNumber}`).first()).toBeVisible();
  await expect(page.getByText("Unfulfilled order lines")).toBeVisible();
  await page.getByRole("button", { name: "Fulfill", exact: true }).click();
  await expect(page).toHaveURL(/\/fulfill/);
  await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue("2");
  // The save bar's button (the page title's breadcrumb also reads "Fulfill…").
  await page.getByRole("button", { name: "Fulfill", exact: true }).last().click();
  await expect(page.getByText("Fulfilled").first()).toBeVisible();

  // The API agrees: fulfilled, and the stock went from 5 to 3 (read with the staff's cookie).
  const response = await page.request.post(API_URL, {
    headers: { "content-type": "application/json", origin: DASHBOARD_URL },
    data: {
      query: `query ($o: ID!, $v: ID!) {
        order(id: $o) { status }
        productVariant(id: $v) { stocks { quantity quantityAllocated } }
      }`,
      variables: { o: orderId, v: variantId },
    },
  });
  expect(await response.json()).toEqual({
    data: {
      order: { status: "FULFILLED" },
      productVariant: { stocks: [{ quantity: 3, quantityAllocated: 0 }] },
    },
  });
});

test("staff prints the order", async () => {
  // window.print() opens a native dialog Playwright can't drive: count the calls instead, then
  // render the page as the printer sees it.
  await page.evaluate(() => {
    // No DOM types in this package: the page's window, typed by hand.
    const target = globalThis as unknown as { print: () => void; printCalls: number };
    target.printCalls = 0;
    target.print = () => {
      target.printCalls += 1;
    };
  });
  await page.getByRole("button", { name: "Print", exact: true }).click();
  expect(
    await page.evaluate(() => (globalThis as unknown as { printCalls: number }).printCalls),
  ).toBe(1);

  const printView = page.getByTestId("order-print-view");
  await expect(printView).toBeHidden();
  await page.emulateMedia({ media: "print" });
  await expect(printView).toBeVisible();
  await expect(page.getByRole("button", { name: "Print", exact: true })).toBeHidden();
  await expect(printView).toContainText(`Order #${orderNumber}`);
  await expect(printView).toContainText(PRODUCT);
  await expect(printView.getByTestId("order-print-total")).toHaveText(/MNT\s*\d/);
  await page.screenshot({ path: "test-results/order-print.png", fullPage: true });
  await page.emulateMedia({ media: null });
});

test("staff creates a draft order from the Drafts list", async () => {
  await page.getByRole("link", { name: "Drafts" }).click();
  await expect(page).toHaveURL(/\/orders\/drafts\?sort=number&asc=false/);
  await expect(page.getByText("All draft orders")).toBeVisible();
  await page.screenshot({ path: "test-results/drafts-list.png" });
  await page.getByRole("button", { name: "Create order" }).click();
  await expect(page.getByText("Draft order created")).toBeVisible();
  await expect(page).toHaveURL(/\/orders\/drafts\/[^/?]+$/);
});

test("staff adds products to the draft and changes a quantity", async () => {
  await page.getByRole("button", { name: "Add products" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Search products").fill(PRODUCT);
  // The product has two variants since M14 (its default one from the create dialog, and the one
  // with stock added above): the draft gets only the stocked "One size" variant, so it has one
  // line.
  await dialog.getByRole("checkbox", { name: `${PRODUCT} One size`, exact: true }).check();
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Order line added")).toBeVisible();
  const summary = page.getByTestId("OrderSummary");
  await expect(summary).toContainText("45,000");

  // The lines are Saleor's canvas grid (no cell text in the DOM): select the first cell, move to
  // Quantity with the arrow keys and type over it, as in a spreadsheet.
  // Glide's scroll layer lies over the canvas and takes the pointer, as for a real mouse.
  // Right after the line arrives the grid may still be laying out and ignore the click (the arrow
  // keys then only scroll it), so retry until the typed digit has opened the quantity editor.
  const grid = page.getByTestId("draft-order-lines-grid").locator(".dvn-scroller");
  const editor = page.locator('[data-test-id="number-cell-input"]');
  await expect(async () => {
    await page.keyboard.press("Escape");
    await grid.click({ position: { x: 60, y: 60 } });
    // Product → status → SKU → variant → quantity.
    for (let step = 0; step < 4; step++) await page.keyboard.press("ArrowRight");
    await page.keyboard.type("2");
    await expect(editor).toHaveValue("2", { timeout: 1_000 });
  }).toPass({ timeout: 10_000 });
  await page.keyboard.press("Enter");
  await expect(page.getByText("Order line updated")).toBeVisible();
  await expect(summary).toContainText("90,000");
  await page.screenshot({ path: "test-results/draft-page.png", fullPage: true });
});

test("staff sets the draft's customer, then finalizes it", async () => {
  await page.getByTestId("change-customer").click();
  const customer = page.getByRole("combobox", { name: "Search Customers" });
  await customer.fill("draft-buyer@example.com");
  await page.getByRole("option", { name: "Use email: draft-buyer@example.com" }).click();
  await expect(page.getByTestId("customer-email")).toHaveText("draft-buyer@example.com");

  // The shop doesn't ship or take addresses yet: no address to set.
  await expect(page.getByTestId("billing-address-section")).toHaveCount(0);
  await expect(page.getByTestId("shipping-address-section")).toHaveCount(0);
  await expect(page.getByTestId("OrderSummary")).not.toContainText("Shipping");

  await page.getByTestId("finalize-button").click();
  await expect(page.getByText("Draft finalized")).toBeVisible();
  await expect(page).toHaveURL(/\/orders\/(?!drafts)[^/?]+$/);
  await expect(page.getByTestId("status-info")).toHaveText("Unfulfilled");
  await expect(page.getByRole("button", { name: "Fulfill", exact: true })).toBeVisible();
});

test("staff fulfils the order made from the draft", async () => {
  await page.getByRole("button", { name: "Fulfill", exact: true }).click();
  await expect(page).toHaveURL(/\/fulfill/);
  await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue("2");
  await page.getByRole("button", { name: "Fulfill", exact: true }).last().click();
  await expect(page.getByTestId("status-info")).toHaveText("Fulfilled");

  // 5 in stock: 2 bought through the API, 2 sold from the draft, both fulfilled.
  const response = await page.request.post(API_URL, {
    headers: { "content-type": "application/json", origin: DASHBOARD_URL },
    data: {
      query: "query ($v: ID!) { productVariant(id: $v) { stocks { quantity quantityAllocated } } }",
      variables: { v: variantId },
    },
  });
  expect(await response.json()).toEqual({
    data: { productVariant: { stocks: [{ quantity: 1, quantityAllocated: 0 }] } },
  });
});
