import { CURRENCIES, type Money } from "@commerce/contracts";
import { TIME_ZONE } from "@/i18n/config";

const LOCALE_TAG = "mn-MN";

// Server-side only (ARCHITECTURE §10.11): client components get strings, so a browser's ICU data
// can't cause a hydration mismatch. Nowhere else formats money or dates.

// Mockup A's price format (M17.5a, owner 2026-12-09): the number, then the symbol, no space
// ("5,000₮"). The locale prints the narrow symbol first, followed by a no-break space, so every
// other part keeps its order (a minus sign stays in front: "-5,000₮") and the symbol moves to the
// end. No whitespace is left, so a case ending ("-өөс") attaches to the price.
export function formatMoney(money: Money): string {
  const { exponent } = CURRENCIES[money.currency];
  const parts = new Intl.NumberFormat(LOCALE_TAG, {
    style: "currency",
    currency: money.currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  }).formatToParts(money.amountMinor / 10 ** exponent);

  const symbol = parts.find((part) => part.type === "currency")?.value ?? "";
  const number = parts
    .filter(
      (part) =>
        part.type !== "currency" &&
        !(part.type === "literal" && /^[\u0020\u00a0\u202f]*$/.test(part.value)),
    )
    .map((part) => part.value)
    .join("");
  return `${number}${symbol}`;
}

export function formatDate(iso: string, style: "short" | "long"): string {
  return new Intl.DateTimeFormat(LOCALE_TAG, {
    dateStyle: style,
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}
