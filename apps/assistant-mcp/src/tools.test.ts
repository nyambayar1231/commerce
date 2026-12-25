import { describe, expect, it } from "vitest";
import type { Query } from "./client.ts";
import type { AssistantOrderSummaryFragment } from "./gql/graphql.ts";
import {
  customerOrders,
  getOrder,
  lowStock,
  ordersNeedingAction,
  READ_CAP,
  salesSummary,
  searchProducts,
} from "./tools.ts";

type Call = { operation: string; variables: Record<string, unknown> };

/** A fake API: answers by operation name and records every call. */
function fakeApi(answer: (call: Call) => unknown) {
  const calls: Call[] = [];
  const query = (async (document: { toString(): string }, variables: Record<string, unknown>) => {
    const operation = /query (\w+)/.exec(document.toString())?.[1] ?? "?";
    const call = { operation, variables };
    calls.push(call);
    return answer(call);
  }) as unknown as Query;
  return { calls, deps: { query, now: () => new Date("2026-12-09T03:00:00Z") } };
}

const money = (amount: number) => ({ amount, currency: "MNT" });

function order(number: number, overrides: Partial<AssistantOrderSummaryFragment> = {}) {
  return {
    number: String(number),
    created: "2026-12-09T02:00:00Z",
    status: "UNFULFILLED",
    chargeStatus: "FULL",
    userEmail: `c${number}@example.com`,
    total: { gross: money(10000) },
    totalCharged: money(10000),
    ...overrides,
  } as AssistantOrderSummaryFragment;
}

function ordersPage(nodes: unknown[], hasNextPage: boolean, totalCount: number) {
  return {
    orders: {
      totalCount,
      pageInfo: { hasNextPage, endCursor: hasNextPage ? "next" : null },
      edges: nodes.map((node) => ({ node })),
    },
  };
}

describe("sales_summary", () => {
  it("defaults to today in Ulaanbaatar and sums only orders that are not canceled", async () => {
    const { calls, deps } = fakeApi(() =>
      ordersPage(
        [
          order(1),
          order(2, { chargeStatus: "NONE", totalCharged: money(0) }),
          order(3, { status: "CANCELED", total: { gross: money(99999) } } as never),
        ],
        false,
        3,
      ),
    );
    const result = await salesSummary.run({}, deps);
    expect(calls[0]?.variables.where).toEqual({
      createdAt: { gte: "2026-12-08T16:00:00.000Z", lte: "2026-12-09T15:59:59.999Z" },
    });
    expect(result).toMatchObject({
      from: "2026-12-09",
      to: "2026-12-09",
      orders: 3,
      salesTotal: "20000 MNT",
      paidTotal: "10000 MNT",
      byStatus: { UNFULFILLED: 2, CANCELED: 1 },
      byPayment: { FULL: 2, NONE: 1 },
      partial: false,
    });
  });

  it("pages, stops at the read cap and says the answer is partial", async () => {
    let page = 0;
    const { calls, deps } = fakeApi(() => {
      page += 1;
      return ordersPage(
        Array.from({ length: 100 }, (_, i) => order(page * 1000 + i)),
        true,
        900,
      );
    });
    const result = (await salesSummary.run({ from: "2026-12-01", to: "2026-12-09" }, deps)) as {
      partial: boolean;
      orders: number;
    };
    expect(calls).toHaveLength(READ_CAP / 100);
    expect(calls[1]?.variables.after).toBe("next");
    expect(result.partial).toBe(true);
    expect(result.orders).toBe(900);
  });

  it("refuses a range that is too long before calling the API", async () => {
    const { calls, deps } = fakeApi(() => ordersPage([], false, 0));
    await expect(salesSummary.run({ from: "2026-01-01", to: "2026-12-31" }, deps)).rejects.toThrow(
      RangeError,
    );
    expect(calls).toHaveLength(0);
  });
});

describe("orders_needing_action", () => {
  it("asks for unshipped and for not fully paid, non-canceled orders", async () => {
    const { calls, deps } = fakeApi(() => ordersPage([order(7)], false, 1));
    const result = await ordersNeedingAction.run({}, deps);
    expect(calls.map((call) => call.variables.where)).toEqual([
      { status: { oneOf: ["UNFULFILLED", "PARTIALLY_FULFILLED"] } },
      {
        status: { oneOf: ["UNFULFILLED", "PARTIALLY_FULFILLED", "FULFILLED"] },
        chargeStatus: { oneOf: ["NONE", "PARTIAL"] },
      },
    ]);
    expect(result).toMatchObject({
      notShipped: { count: 1, orders: [{ number: "7", created: "2026-12-09 10:00" }] },
    });
  });
});

describe("get_order", () => {
  const detail = (number: number) => ({
    ...order(number),
    shippingMethodName: "Courier",
    shippingAddress: { city: "Ulaanbaatar" },
    shippingPrice: { gross: money(5000) },
    totalBalance: money(0),
    lines: [
      {
        productName: "Kettle",
        variantName: "",
        productSku: "K-1",
        quantity: 2,
        quantityFulfilled: 0,
        totalPrice: { gross: money(5000) },
      },
    ],
  });

  it("returns the order whose number matches exactly, with the city only", async () => {
    const { deps } = fakeApi(() => ({
      orders: { edges: [{ node: detail(10420) }, { node: detail(1042) }] },
    }));
    const result = await getOrder.run({ number: "1042" }, deps);
    expect(result).toMatchObject({
      found: true,
      number: "1042",
      shipping: { method: "Courier", city: "Ulaanbaatar", price: "5000 MNT" },
      lines: [{ product: "Kettle", variant: null, quantity: 2, total: "5000 MNT" }],
    });
  });

  it("says when there is no such order", async () => {
    const { deps } = fakeApi(() => ({ orders: { edges: [{ node: detail(10420) }] } }));
    expect(await getOrder.run({ number: "1042" }, deps)).toEqual({ found: false, number: "1042" });
  });
});

const variant = (name: string, quantity: number, allocated: number, track = true) => ({
  name,
  sku: name.toUpperCase(),
  trackInventory: track,
  price: money(12000),
  stocks: [{ quantity, quantityAllocated: allocated, warehouse: { name: "Main" } }],
});

describe("low_stock", () => {
  it("lists tracked variants at or below the threshold, lowest first", async () => {
    const { deps } = fakeApi(() => ({
      products: {
        pageInfo: { hasNextPage: false, endCursor: null },
        edges: [
          {
            node: {
              name: "Kettle",
              isPublished: false,
              isWholesale: true,
              category: { name: "Kitchen" },
              variants: [variant("red", 5, 2), variant("blue", 10, 0), variant("green", 1, 1)],
            },
          },
          {
            node: {
              name: "Mug",
              isPublished: false,
              isWholesale: false,
              category: null,
              variants: [variant("one", 0, 0, false)],
            },
          },
        ],
      },
    }));
    expect(await lowStock.run({}, deps)).toEqual({
      threshold: 3,
      count: 2,
      variants: [
        {
          product: "Kettle",
          category: "Kitchen",
          variant: "green",
          sku: "GREEN",
          online: false,
          wholesale: true,
          available: 0,
        },
        {
          product: "Kettle",
          category: "Kitchen",
          variant: "red",
          sku: "RED",
          online: false,
          wholesale: true,
          available: 3,
        },
      ],
      partial: false,
    });
  });
});

describe("search_products", () => {
  it("returns price and stock per warehouse", async () => {
    const { calls, deps } = fakeApi(() => ({
      products: {
        pageInfo: { hasNextPage: false, endCursor: null },
        edges: [
          {
            node: {
              name: "Kettle",
              isPublished: false,
              isWholesale: true,
              category: { name: "Kitchen" },
              thumbnail: { url: "https://cdn.example/kettle.jpg" },
              variants: [variant("red", 5, 2)],
            },
          },
        ],
      },
    }));
    const result = await searchProducts.run({ query: "kettle" }, deps);
    expect(calls[0]?.variables).toMatchObject({ first: 100, search: "kettle" });
    expect(result).toMatchObject({
      count: 1,
      products: [
        {
          name: "Kettle",
          category: "Kitchen",
          online: false,
          wholesale: true,
          image: "https://cdn.example/kettle.jpg",
          variants: [
            {
              price: "12000 MNT",
              available: 3,
              byWarehouse: [{ warehouse: "Main", inStock: 5, reserved: 2 }],
            },
          ],
        },
      ],
    });
  });
});

describe("search_products filters", () => {
  const product = (name: string, category: string | null, image: boolean, prices: number[]) => ({
    name,
    description: JSON.stringify({
      blocks: [{ type: "paragraph", data: { text: `<b>${name}</b>` } }],
    }),
    isPublished: true,
    isWholesale: false,
    category: category ? { name: category } : null,
    thumbnail: image ? { url: `https://cdn.example/${name}.png` } : null,
    variants: prices.map((amount, i) => ({ ...variant(`v${i}`, 2, 0), price: money(amount) })),
  });
  const pages = [
    [
      product("Kettle A", "Ус буцалгагч", true, [30000, 25000]),
      product("Mixer", "Миксер", true, [9000]),
    ],
    [
      product("Kettle B", "ус буцалгагч", true, [15000]),
      product("Kettle C", "Ус буцалгагч", false, [1]),
    ],
  ];

  it("lists the whole catalogue, filtered by photo and category, across pages", async () => {
    const { calls, deps } = fakeApi((call) => {
      const index = call.variables.after === "p2" ? 1 : 0;
      return {
        products: {
          pageInfo: { hasNextPage: index === 0, endCursor: index === 0 ? "p2" : null },
          edges: (pages[index] ?? []).map((node) => ({ node })),
        },
      };
    });
    const result = await searchProducts.run(
      { category: "УС БУЦАЛГАГЧ", withImage: true, limit: 1 },
      deps,
    );
    expect(calls).toHaveLength(2);
    expect(calls[0]?.variables).not.toHaveProperty("search");
    expect(result).toMatchObject({
      matched: 2,
      offset: 0,
      count: 1,
      nextOffset: 1,
      partial: false,
      products: [
        {
          name: "Kettle A",
          description: "Kettle A",
          price: "25000 MNT – 30000 MNT",
          available: 4,
          image: "https://cdn.example/Kettle A.png",
        },
      ],
    });
    const next = await searchProducts.run(
      { category: "ус буцалгагч", withImage: true, limit: 1, offset: 1 },
      deps,
    );
    expect(next).toMatchObject({
      matched: 2,
      offset: 1,
      count: 1,
      nextOffset: null,
      products: [{ name: "Kettle B", price: "15000 MNT" }],
    });
  });
});

describe("customer_orders", () => {
  it("returns each matching customer with their latest orders", async () => {
    const { deps } = fakeApi(() => ({
      customers: {
        edges: [
          {
            node: {
              email: "a@example.com",
              firstName: "",
              lastName: "",
              orders: { totalCount: 1, edges: [{ node: order(5) }] },
            },
          },
        ],
      },
    }));
    expect(await customerOrders.run({ customer: "a@example.com" }, deps)).toMatchObject({
      count: 1,
      customers: [{ email: "a@example.com", name: null, orderCount: 1 }],
    });
  });
});
