import "server-only";

import { connection } from "next/server";
import { DeliveryPricesDocument, type DeliveryPricesQuery } from "@/gql/graphql";
import { cachedQuery, tags } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { toMoney } from "@/lib/money";
import type { DeliveryPriceView } from "./types";

// The home's delivery strip (M17.4c): the shop's public active shipping methods (M17.4a), reduced
// to the one price the strip shows. No delivery day or time, ever (system.md §9).

type DeliveryMethod = DeliveryPricesQuery["shop"]["availableShippingMethods"][number];

/**
 * The strip's price from the shop's active methods: none → `null` (no strip); the cheapest price 0
 * → free; one price, or several at the same price → that price; otherwise the cheapest, "from".
 * Money maths and formatting go through `@commerce/contracts` and `formatMoney`, never by hand.
 */
export function toDeliveryPrice(methods: readonly DeliveryMethod[]): DeliveryPriceView | null {
  const prices = methods.map((method) => toMoney(method.price));
  const [first, ...rest] = prices;
  if (first === undefined) return null;

  const cheapest = rest.reduce(
    (min, price) => (price.amountMinor < min.amountMinor ? price : min),
    first,
  );
  if (cheapest.amountMinor === 0) return { kind: "free" };

  const differing = prices.some((price) => price.amountMinor !== cheapest.amountMinor);
  return { kind: "price", price: formatMoney(cheapest), from: differing };
}

async function getDeliveryPriceCached(): Promise<DeliveryPriceView | null> {
  "use cache";
  const data = await cachedQuery(DeliveryPricesDocument, { tags: [tags.shipping] });
  return toDeliveryPrice(data.shop.availableShippingMethods);
}

/**
 * The cheapest delivery price for the home strip; `null` when the shop has no active method, so
 * the strip renders nothing. `connection()` first: no API call at build time (ARCHITECTURE §10.7).
 */
export async function getDeliveryPrice(): Promise<DeliveryPriceView | null> {
  await connection();
  return getDeliveryPriceCached();
}
