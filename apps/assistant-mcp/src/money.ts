import {
  addMoney,
  CURRENCIES,
  type CurrencyCode,
  formatDecimal,
  type Money,
  parseDecimal,
} from "@commerce/contracts";

// Money from the API (`Money.amount` is a decimal number) into `@commerce/contracts` minor units,
// so sums are exact (ADR-0013), and back into text for the model.

export type ApiMoney = { amount: number; currency: string };

export function fromApi(money: ApiMoney): Money {
  if (!(money.currency in CURRENCIES)) throw new RangeError(`Unknown currency ${money.currency}.`);
  return parseDecimal(String(money.amount), money.currency as CurrencyCode);
}

/** "125000 MNT": unambiguous for the model, which words it in the owner's language. */
export function show(money: Money): string {
  return `${formatDecimal(money)} ${money.currency}`;
}

export function sum(values: readonly Money[], currency: CurrencyCode = "MNT"): Money {
  return values.reduce((total, value) => addMoney(total, value), parseDecimal("0", currency));
}
