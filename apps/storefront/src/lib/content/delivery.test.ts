import { mnt } from "@commerce/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DeliveryPricesDocument } from "@/gql/graphql";
import { formatMoney } from "@/lib/format";

vi.mock("next/server", () => ({ connection: async () => undefined }));
const cachedQuery = vi.fn();
vi.mock("@/lib/api", () => ({
  cachedQuery: (...args: unknown[]) => cachedQuery(...args),
  tags: { shipping: "shipping" },
}));

const { getDeliveryPrice, toDeliveryPrice } = await import("./delivery");

// The delivery strip's data (M17.4c): the mapping is pure, so the price rules are tested without
// the API; the loader's one query is checked for its cache tag.

type Method = { price: { amount: number; currency: string } };

function method(amount: number): Method {
  return { price: { amount, currency: "MNT" } };
}

beforeEach(() => {
  cachedQuery.mockReset();
});

describe("toDeliveryPrice", () => {
  it("takes the cheapest of several prices, marked as a starting price", () => {
    expect(toDeliveryPrice([method(15000), method(5000)])).toEqual({
      kind: "price",
      price: formatMoney(mnt(5000)),
      from: true,
    });
  });

  it("is not a starting price with a single method", () => {
    expect(toDeliveryPrice([method(5000)])).toEqual({
      kind: "price",
      price: formatMoney(mnt(5000)),
      from: false,
    });
  });

  it("is not a starting price when every method costs the same", () => {
    expect(toDeliveryPrice([method(5000), method(5000)])).toEqual({
      kind: "price",
      price: formatMoney(mnt(5000)),
      from: false,
    });
  });

  it("is free when the cheapest method costs 0", () => {
    expect(toDeliveryPrice([method(0), method(5000)])).toEqual({ kind: "free" });
  });

  it("is null when the shop has no active method", () => {
    expect(toDeliveryPrice([])).toBeNull();
  });
});

describe("getDeliveryPrice", () => {
  it("asks the API for the shop's shipping prices, tagged as shipping", async () => {
    cachedQuery.mockResolvedValue({
      shop: { availableShippingMethods: [method(15000), method(5000)] },
    });

    expect(await getDeliveryPrice()).toEqual({
      kind: "price",
      price: formatMoney(mnt(5000)),
      from: true,
    });
    expect(cachedQuery).toHaveBeenCalledWith(DeliveryPricesDocument, { tags: ["shipping"] });
  });

  it("is null when the API lists no method", async () => {
    cachedQuery.mockResolvedValue({ shop: { availableShippingMethods: [] } });
    expect(await getDeliveryPrice()).toBeNull();
  });
});
