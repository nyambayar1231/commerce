import { closeDb, getDb, schema } from "@commerce/db";
import { sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createStaff, createTestClient, expectPermissionDenied } from "../../../test/graphql.ts";

// The staff `orders` query and the order payment fields through the app (M6.1).
const db = getDb();
const client = createTestClient(db);

beforeEach(async () => {
  await db.$client.unsafe(
    'TRUNCATE "user", permission_group, "order", checkout, payment_transaction CASCADE',
  );
});

afterAll(async () => {
  await closeDb();
});

const ADDRESS = { firstName: "A", lastName: "B", streetAddress1: "C", city: "D", country: "MN" };

async function seedOrder(
  email: string,
  status: "UNFULFILLED" | "CANCELED",
  charged: number,
  eventUserId: string | null,
) {
  const [order] = await db
    .insert(schema.order)
    .values({
      status,
      userEmail: email,
      billingAddress: ADDRESS,
      shippingAddress: ADDRESS,
      shippingMethodName: "Standard",
      shippingPriceAmount: 0,
      subtotalAmount: 1000,
      totalAmount: 1000,
      currency: "MNT",
    })
    .returning();
  if (!order) throw new Error("no order");
  await db
    .insert(schema.orderEvent)
    .values({ orderId: order.id, type: "PLACED", userId: eventUserId });
  if (charged > 0) {
    await db.insert(schema.paymentTransaction).values({
      orderId: order.id,
      provider: "manual",
      name: "Manual",
      currency: "MNT",
      chargedAmount: charged,
      refundedAmount: 100,
      idempotencyKey: crypto.randomUUID(),
    });
  }
  return order;
}

/** An order with full control over its money and creation date (the filter tests below). */
async function seedOrderWith(seed: {
  email: string;
  status?: "UNFULFILLED" | "CANCELED";
  total?: number;
  charged?: number;
  refunded?: number;
  createdAt?: string;
}) {
  const total = seed.total ?? 1000;
  const [order] = await db
    .insert(schema.order)
    .values({
      status: seed.status ?? "UNFULFILLED",
      userEmail: seed.email,
      billingAddress: ADDRESS,
      shippingAddress: ADDRESS,
      shippingMethodName: "Standard",
      shippingPriceAmount: 0,
      subtotalAmount: total,
      totalAmount: total,
      currency: "MNT",
      ...(seed.createdAt
        ? { createdAt: sql`${seed.createdAt}::timestamptz` as unknown as Date }
        : {}),
    })
    .returning();
  if (!order) throw new Error("no order");
  if (seed.charged !== undefined) {
    await db.insert(schema.paymentTransaction).values({
      orderId: order.id,
      provider: "manual",
      name: "Manual",
      currency: "MNT",
      chargedAmount: seed.charged,
      refundedAmount: seed.refunded ?? 0,
      idempotencyKey: crypto.randomUUID(),
    });
  }
  return order;
}

const ORDERS = `query($where: OrderWhereInput, $sort: OrderSortingInput, $search: String) {
  orders(first: 10, where: $where, sortBy: $sort, search: $search) {
    totalCount
    edges { node {
      number userEmail status chargeStatus authorizeStatus
      totalCharged { amount } totalRefunded { amount } totalChargePending { amount } totalBalance { amount }
      events { type user { email } }
    } }
    pageInfo { hasNextPage hasPreviousPage }
  }
}`;

type OrdersData = {
  orders: {
    totalCount: number;
    edges: { node: Record<string, unknown> }[];
    pageInfo: { hasNextPage: boolean; hasPreviousPage: boolean };
  };
};

const ORDER_CHARGES = `query($where: OrderWhereInput) {
  orders(first: 20, where: $where) {
    totalCount
    edges { node { userEmail chargeStatus } }
  }
}`;

type OrderCharges = {
  orders: {
    totalCount: number;
    edges: { node: { userEmail: string; chargeStatus: string } }[];
  };
};

/** The `userEmail` and `chargeStatus` nodes of an ORDER_CHARGES result, in list order. */
const chargesOf = (body: { data?: unknown }) =>
  (body.data as OrderCharges).orders.edges.map((edge) => edge.node);

describe("orders", () => {
  it("lists, filters and sorts orders with their payment fields for MANAGE_ORDERS", async () => {
    const staff = await createStaff(db, ["MANAGE_ORDERS"]);
    const [user] = await db.select().from(schema.user);
    await seedOrder("paid@example.com", "UNFULFILLED", 1100, user?.id ?? null);
    await seedOrder("canceled@example.com", "CANCELED", 0, null);

    const { body } = await client.gql(
      ORDERS,
      { where: { status: { eq: "UNFULFILLED" } }, sort: { field: "CUSTOMER", direction: "ASC" } },
      staff.token,
    );
    expect(body.errors).toBeUndefined();
    const data = body.data as OrdersData;
    expect(data.orders.totalCount).toBe(1);
    expect(data.orders.edges[0]?.node).toEqual({
      number: expect.stringMatching(/^\d+$/),
      userEmail: "paid@example.com",
      status: "UNFULFILLED",
      chargeStatus: "FULL",
      authorizeStatus: "FULL",
      totalCharged: { amount: 1000 },
      totalRefunded: { amount: 100 },
      totalChargePending: { amount: 0 },
      totalBalance: { amount: 0 },
      events: [{ type: "PLACED", user: { email: user?.email } }],
    });

    const searched = await client.gql(ORDERS, { search: "canceled" }, staff.token);
    expect((searched.body.data as OrdersData).orders.edges.map((edge) => edge.node.status)).toEqual(
      ["CANCELED"],
    );
  });

  it("filters by chargeStatus and agrees with each order's computed chargeStatus", async () => {
    const staff = await createStaff(db, ["MANAGE_ORDERS"]);
    await seedOrderWith({ email: "none@example.com" });
    await seedOrderWith({ email: "partial@example.com", charged: 400 });
    // A refund counts: 1200 charged − 200 refunded is the 1000 total.
    await seedOrderWith({ email: "full@example.com", charged: 1200, refunded: 200 });
    await seedOrderWith({ email: "over@example.com", charged: 1500 });
    await seedOrderWith({ email: "free@example.com", total: 0 });
    await seedOrderWith({ email: "canceled-none@example.com", status: "CANCELED" });

    // First read every order's charge status through the resolver; the filter must agree.
    const all = await client.gql(ORDER_CHARGES, {}, staff.token);
    expect(all.body.errors).toBeUndefined();
    const computed = new Map(
      (all.body.data as OrderCharges).orders.edges.map(({ node }) => [
        node.userEmail,
        node.chargeStatus,
      ]),
    );
    expect(computed).toEqual(
      new Map([
        ["none@example.com", "NONE"],
        ["partial@example.com", "PARTIAL"],
        ["full@example.com", "FULL"],
        ["over@example.com", "OVERCHARGED"],
        ["free@example.com", "FULL"],
        ["canceled-none@example.com", "NONE"],
      ]),
    );

    const cases = [
      ["NONE", ["canceled-none@example.com", "none@example.com"]],
      ["PARTIAL", ["partial@example.com"]],
      ["FULL", ["free@example.com", "full@example.com"]],
      ["OVERCHARGED", ["over@example.com"]],
    ] as const;
    for (const [eq, emails] of cases) {
      const { body } = await client.gql(
        ORDER_CHARGES,
        { where: { chargeStatus: { eq } } },
        staff.token,
      );
      expect(body.errors).toBeUndefined();
      const nodes = chargesOf(body);
      expect(nodes.map((node) => node.userEmail)).toEqual(emails);
      for (const node of nodes) expect(node.chargeStatus).toBe(eq);
      expect((body.data as OrderCharges).orders.totalCount).toBe(emails.length);
    }

    const oneOf = await client.gql(
      ORDER_CHARGES,
      { where: { chargeStatus: { oneOf: ["NONE", "PARTIAL"] } } },
      staff.token,
    );
    expect(chargesOf(oneOf.body).map((node) => node.userEmail)).toEqual([
      "canceled-none@example.com",
      "partial@example.com",
      "none@example.com",
    ]);

    const combined = await client.gql(
      ORDER_CHARGES,
      { where: { chargeStatus: { eq: "NONE" }, status: { eq: "CANCELED" } } },
      staff.token,
    );
    expect(chargesOf(combined.body).map((node) => node.userEmail)).toEqual([
      "canceled-none@example.com",
    ]);
  });

  it("prefers eq over oneOf for chargeStatus, as OrderStatusEnumFilterInput does", async () => {
    const staff = await createStaff(db, ["MANAGE_ORDERS"]);
    await seedOrderWith({ email: "unfulfilled@example.com", charged: 1000 });
    await seedOrderWith({ email: "canceled@example.com", status: "CANCELED" });

    const byStatus = await client.gql(
      ORDER_CHARGES,
      { where: { status: { eq: "CANCELED", oneOf: ["UNFULFILLED"] } } },
      staff.token,
    );
    const byCharge = await client.gql(
      ORDER_CHARGES,
      { where: { chargeStatus: { eq: "NONE", oneOf: ["FULL"] } } },
      staff.token,
    );
    expect(byStatus.body.errors).toBeUndefined();
    expect(byCharge.body.errors).toBeUndefined();
    expect(chargesOf(byStatus.body).map((node) => node.userEmail)).toEqual([
      "canceled@example.com",
    ]);
    expect(chargesOf(byCharge.body).map((node) => node.userEmail)).toEqual([
      "canceled@example.com",
    ]);
  });

  it("filters by createdAt through the DateTime range", async () => {
    const staff = await createStaff(db, ["MANAGE_ORDERS"]);
    await seedOrderWith({ email: "early@example.com", createdAt: "2026-01-02T10:00:00.000000Z" });
    await seedOrderWith({ email: "middle@example.com", createdAt: "2026-01-02T11:00:00.000000Z" });
    await seedOrderWith({ email: "late@example.com", createdAt: "2026-01-02T12:00:00.000000Z" });
    const emails = async (createdAt: object) =>
      chargesOf((await client.gql(ORDER_CHARGES, { where: { createdAt } }, staff.token)).body).map(
        (node) => node.userEmail,
      );

    // Both bounds are inclusive, and the default sort is number DESC.
    expect(await emails({ gte: "2026-01-02T11:00:00Z" })).toEqual([
      "late@example.com",
      "middle@example.com",
    ]);
    expect(await emails({ lte: "2026-01-02T11:00:00Z" })).toEqual([
      "middle@example.com",
      "early@example.com",
    ]);
    expect(await emails({ gte: "2026-01-02T11:00:00Z", lte: "2026-01-02T12:00:00Z" })).toEqual([
      "late@example.com",
      "middle@example.com",
    ]);
  });

  it("denies callers without MANAGE_ORDERS", async () => {
    const other = await createStaff(db, ["MANAGE_PRODUCTS"]);
    expectPermissionDenied(await client.gql(ORDERS, {}, other.token), ["MANAGE_ORDERS"]);
    expectPermissionDenied(await client.gql(ORDERS, {}), ["MANAGE_ORDERS"]);
  });
});
