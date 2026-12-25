import { z } from "zod";
import type { Query } from "./client.ts";
import { dayRange, localTime, todayInUlaanbaatar } from "./dates.ts";
import { descriptionText } from "./description.ts";
import {
  AssistantCustomerOrdersDocument,
  AssistantOrderDetailDocument,
  type AssistantOrderSummaryFragment,
  AssistantOrdersDocument,
  type AssistantOrdersQuery,
  AssistantProductsDocument,
  type AssistantProductsQuery,
  type OrderWhereInput,
} from "./gql/graphql.ts";
import { fromApi, show, sum } from "./money.ts";

// The owner assistant's tools (ADR-0017 §5, ARCHITECTURE §14). Each one runs fixed queries with
// the query-only app token, caps how much it reads, and returns compact JSON the model words in
// the owner's language. No addresses beyond the city, no phones, no payment references.

export type Deps = { query: Query; now: () => Date };

/** Orders or variants one call may read; beyond it the answer says `partial: true`. */
export const READ_CAP = 500;
const PAGE = 100;

export type ToolDefinition<S extends z.ZodRawShape> = {
  name: string;
  description: string;
  input: S;
  run: (args: z.infer<z.ZodObject<S>>, deps: Deps) => Promise<unknown>;
};

const define = <S extends z.ZodRawShape>(tool: ToolDefinition<S>) => tool;

const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .describe("A calendar day in Ulaanbaatar, YYYY-MM-DD.");

function orderSummary(order: AssistantOrderSummaryFragment) {
  return {
    number: order.number,
    created: localTime(order.created),
    status: order.status,
    payment: order.chargeStatus,
    customerEmail: order.userEmail ?? null,
    total: show(fromApi(order.total.gross)),
    paid: show(fromApi(order.totalCharged)),
  };
}

/** Reads every page of `orders(where)` up to READ_CAP. */
async function readOrders(deps: Deps, where: OrderWhereInput) {
  const orders: AssistantOrderSummaryFragment[] = [];
  let after: string | null = null;
  let totalCount = 0;
  for (;;) {
    const data: AssistantOrdersQuery = await deps.query(AssistantOrdersDocument, {
      first: Math.min(PAGE, READ_CAP - orders.length),
      after,
      where,
    });
    const page = data.orders;
    if (!page) break;
    totalCount = page.totalCount ?? totalCount;
    for (const edge of page.edges) orders.push(edge.node);
    if (!page.pageInfo.hasNextPage || orders.length >= READ_CAP) break;
    after = page.pageInfo.endCursor ?? null;
  }
  return { orders, totalCount, partial: totalCount > orders.length };
}

function countBy<T>(items: readonly T[], key: (item: T) => string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) counts[key(item)] = (counts[key(item)] ?? 0) + 1;
  return counts;
}

export const salesSummary = define({
  name: "sales_summary",
  description:
    "Orders and sales for a range of days in Ulaanbaatar time (default: today). Returns the number " +
    "of orders, the sales total of orders that are not canceled, how much of it is paid, and " +
    "counts by order status and by payment status. Use it for 'how many orders today', 'sales " +
    "this week', 'how much did we sell in November'. At most 92 days per call.",
  input: { from: day.optional(), to: day.optional() },
  async run({ from, to }, deps) {
    const today = todayInUlaanbaatar(deps.now());
    const range = dayRange(from ?? to ?? today, to ?? from ?? today);
    const { orders, totalCount, partial } = await readOrders(deps, { createdAt: range });
    const sold = orders.filter((order) => order.status !== "CANCELED");
    return {
      from: from ?? to ?? today,
      to: to ?? from ?? today,
      orders: totalCount,
      salesTotal: show(sum(sold.map((order) => fromApi(order.total.gross)))),
      paidTotal: show(sum(sold.map((order) => fromApi(order.totalCharged)))),
      byStatus: countBy(orders, (order) => order.status),
      byPayment: countBy(orders, (order) => order.chargeStatus),
      partial,
      ...(partial ? { note: `Only the newest ${orders.length} orders were summed.` } : {}),
    };
  },
});

export const ordersNeedingAction = define({
  name: "orders_needing_action",
  description:
    "Orders the owner must act on: orders not yet shipped (unfulfilled or partly fulfilled) and " +
    "orders not fully paid (excluding canceled ones). Newest first, with number, date, customer " +
    "email, total and amount paid.",
  input: {},
  async run(_args, deps) {
    const [toShip, unpaid] = await Promise.all([
      readOrders(deps, { status: { oneOf: ["UNFULFILLED", "PARTIALLY_FULFILLED"] } }),
      readOrders(deps, {
        status: { oneOf: ["UNFULFILLED", "PARTIALLY_FULFILLED", "FULFILLED"] },
        chargeStatus: { oneOf: ["NONE", "PARTIAL"] },
      }),
    ]);
    return {
      notShipped: { count: toShip.totalCount, orders: toShip.orders.map(orderSummary) },
      notFullyPaid: { count: unpaid.totalCount, orders: unpaid.orders.map(orderSummary) },
      partial: toShip.partial || unpaid.partial,
    };
  },
});

export const getOrder = define({
  name: "get_order",
  description:
    "One order by its number (the number customers and the dashboard show, e.g. 1042): status, " +
    "payment, lines, totals, delivery method and city.",
  input: {
    number: z
      .string()
      .regex(/^\d{1,15}$/)
      .describe("The order number, digits only."),
  },
  async run({ number }, deps) {
    const data = await deps.query(AssistantOrderDetailDocument, { first: 20, search: number });
    const order = data.orders?.edges.map((edge) => edge.node).find((o) => o.number === number);
    if (!order) return { found: false, number };
    return {
      found: true,
      ...orderSummary(order),
      balance: show(fromApi(order.totalBalance)),
      shipping: {
        method: order.shippingMethodName ?? null,
        city: order.shippingAddress?.city || null,
        price: show(fromApi(order.shippingPrice.gross)),
      },
      lines: order.lines.map((line) => ({
        product: line.productName,
        variant: line.variantName || null,
        sku: line.productSku ?? null,
        quantity: line.quantity,
        shipped: line.quantityFulfilled,
        total: show(fromApi(line.totalPrice.gross)),
      })),
    };
  },
});

function variantStock(variant: {
  trackInventory: boolean;
  stocks?:
    | readonly { quantity: number; quantityAllocated: number; warehouse: { name: string } }[]
    | null;
}) {
  const stocks = variant.stocks ?? [];
  return {
    available: stocks.reduce((total, stock) => total + stock.quantity - stock.quantityAllocated, 0),
    byWarehouse: stocks.map((stock) => ({
      warehouse: stock.warehouse.name,
      inStock: stock.quantity,
      reserved: stock.quantityAllocated,
    })),
  };
}

export const lowStock = define({
  name: "low_stock",
  description:
    "Product variants whose available stock (in stock minus reserved for orders) is at or below " +
    "a threshold (default 3), lowest first. Only variants that track inventory. " +
    "`online` and `wholesale` say where the product is sold: the online store, the physical " +
    "wholesale store, both or neither.",
  input: {
    threshold: z.number().int().min(0).max(1000).optional().describe("Default 3."),
  },
  async run({ threshold = 3 }, deps) {
    const low: {
      product: string;
      category: string | null;
      variant: string | null;
      sku: string | null;
      online: boolean;
      wholesale: boolean;
      available: number;
    }[] = [];
    let after: string | null = null;
    let variantsRead = 0;
    let partial = false;
    for (;;) {
      const data: AssistantProductsQuery = await deps.query(AssistantProductsDocument, {
        first: PAGE,
        after,
      });
      const page = data.products;
      if (!page) break;
      for (const { node: product } of page.edges) {
        for (const variant of product.variants) {
          variantsRead += 1;
          if (!variant.trackInventory) continue;
          const { available } = variantStock(variant);
          if (available <= threshold) {
            low.push({
              product: product.name,
              category: product.category?.name ?? null,
              variant: variant.name || null,
              sku: variant.sku ?? null,
              online: product.isPublished,
              wholesale: product.isWholesale,
              available,
            });
          }
        }
      }
      if (!page.pageInfo.hasNextPage) break;
      if (variantsRead >= READ_CAP) {
        partial = true;
        break;
      }
      after = page.pageInfo.endCursor ?? null;
    }
    low.sort((a, b) => a.available - b.available);
    return { threshold, count: low.length, variants: low, partial };
  },
});

const SHOWN_MAX = 20;

export const searchProducts = define({
  name: "search_products",
  description:
    "Find or list products. Every filter is optional: words from the name, part of a category " +
    "name, only products that have a photo. With no filters it lists the whole catalogue. Each " +
    "product comes with its category, a short description, its price (a range when variants " +
    "differ), available stock, where it is sold (`online`: the online store, `wholesale`: the " +
    "physical wholesale store; both, one or neither), and the URL of its main photo (null if " +
    "none). A product that is not online is not hidden when `wholesale` is true. `matched` is how " +
    "many products fit; `limit` of them are returned from `offset` on, and `nextOffset` (null when " +
    "none are left) fetches the next batch with the same filters. Use the returned category only; " +
    "never guess one from the product name.",
  input: {
    query: z.string().trim().min(1).max(100).optional().describe("Words from the product name."),
    category: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional()
      .describe("Part of a category name, any case."),
    withImage: z.boolean().optional().describe("true: only products that have a photo."),
    limit: z
      .number()
      .int()
      .min(1)
      .max(SHOWN_MAX)
      .optional()
      .describe(`How many to return, default 10, at most ${SHOWN_MAX}.`),
    offset: z
      .number()
      .int()
      .min(0)
      .max(READ_CAP)
      .optional()
      .describe("How many matching products to skip, default 0: the previous call's nextOffset."),
  },
  async run({ query, category, withImage, limit = 10, offset = 0 }, deps) {
    const wanted = category?.toLocaleLowerCase();
    const matches: NonNullable<AssistantProductsQuery["products"]>["edges"][number]["node"][] = [];
    let after: string | null = null;
    let read = 0;
    let partial = false;
    for (;;) {
      const data: AssistantProductsQuery = await deps.query(AssistantProductsDocument, {
        first: PAGE,
        after,
        ...(query ? { search: query } : {}),
      });
      const page = data.products;
      if (!page) break;
      for (const { node } of page.edges) {
        read += 1;
        if (withImage && !node.thumbnail) continue;
        if (wanted && !node.category?.name.toLocaleLowerCase().includes(wanted)) continue;
        matches.push(node);
      }
      if (!page.pageInfo.hasNextPage) break;
      if (read >= READ_CAP) {
        partial = true;
        break;
      }
      after = page.pageInfo.endCursor ?? null;
    }
    const products = matches.slice(offset, offset + limit).map((node) => {
      const prices = node.variants.map((variant) => fromApi(variant.price));
      const amounts = prices.map((price) => price.amountMinor);
      const low = prices[amounts.indexOf(Math.min(...amounts))];
      const high = prices[amounts.indexOf(Math.max(...amounts))];
      const tracked = node.variants.filter((variant) => variant.trackInventory);
      return {
        name: node.name,
        category: node.category?.name ?? null,
        description: descriptionText(node.description),
        price:
          !low || !high
            ? null
            : low.amountMinor === high.amountMinor
              ? show(low)
              : `${show(low)} – ${show(high)}`,
        available:
          tracked.length === 0
            ? "not tracked"
            : tracked.reduce((total, variant) => total + variantStock(variant).available, 0),
        online: node.isPublished,
        wholesale: node.isWholesale,
        image: node.thumbnail?.url ?? null,
        variants: node.variants.map((variant) => ({
          name: variant.name || null,
          sku: variant.sku ?? null,
          price: show(fromApi(variant.price)),
          ...(variant.trackInventory ? variantStock(variant) : { available: "not tracked" }),
        })),
      };
    });
    return {
      filters: { query: query ?? null, category: category ?? null, withImage: withImage ?? false },
      matched: matches.length,
      offset,
      count: products.length,
      nextOffset: offset + products.length < matches.length ? offset + products.length : null,
      products,
      partial,
    };
  },
});

export const customerOrders = define({
  name: "customer_orders",
  description:
    "A customer's latest orders (up to 10), found by email or name. If several customers match, " +
    "returns each with their orders.",
  input: { customer: z.string().trim().min(2).max(100).describe("Email or name.") },
  async run({ customer }, deps) {
    const data = await deps.query(AssistantCustomerOrdersDocument, { search: customer, first: 10 });
    const customers = (data.customers?.edges ?? []).map(({ node }) => ({
      email: node.email,
      name: `${node.firstName} ${node.lastName}`.trim() || null,
      orderCount: node.orders?.totalCount ?? 0,
      latestOrders: (node.orders?.edges ?? []).map((edge) => orderSummary(edge.node)),
    }));
    return { search: customer, count: customers.length, customers };
  },
});

export const TOOLS = [
  salesSummary,
  ordersNeedingAction,
  getOrder,
  lowStock,
  searchProducts,
  customerOrders,
] as const;
