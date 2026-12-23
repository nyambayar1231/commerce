// Dates as the owner means them: calendar days in Ulaanbaatar. Mongolia has used UTC+8 all year
// since 2017 (no daylight saving), so a fixed offset is exact.

const OFFSET = "+08:00";
const OFFSET_MS = 8 * 60 * 60 * 1000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** The longest range one call may sum, so a question can't page through years of orders. */
export const MAX_RANGE_DAYS = 92;

/** Today's date in Ulaanbaatar as YYYY-MM-DD. */
export function todayInUlaanbaatar(now: Date): string {
  return new Date(now.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

function parseDay(value: string, name: string): number {
  if (!DATE.test(value)) throw new RangeError(`${name} must be a date like 2026-12-09.`);
  const ms = Date.parse(`${value}T00:00:00${OFFSET}`);
  if (Number.isNaN(ms) || new Date(ms + OFFSET_MS).toISOString().slice(0, 10) !== value) {
    throw new RangeError(`${name} is not a real date: ${value}.`);
  }
  return ms;
}

/** From the start of `from` to the end of `to`, both Ulaanbaatar days, as UTC ISO bounds. */
export function dayRange(from: string, to: string): { gte: string; lte: string } {
  const start = parseDay(from, "from");
  const end = parseDay(to, "to");
  if (end < start) throw new RangeError("to is before from.");
  const days = (end - start) / 86_400_000 + 1;
  if (days > MAX_RANGE_DAYS) {
    throw new RangeError(`At most ${MAX_RANGE_DAYS} days at a time; ask for a shorter range.`);
  }
  return {
    gte: new Date(start).toISOString(),
    lte: new Date(end + 86_400_000 - 1).toISOString(),
  };
}

/** A timestamp from the API as an Ulaanbaatar local time, "2026-12-09 14:05". */
export function localTime(iso: string): string {
  return new Date(Date.parse(iso) + OFFSET_MS).toISOString().slice(0, 16).replace("T", " ");
}
