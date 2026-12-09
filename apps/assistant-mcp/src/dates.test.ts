import { describe, expect, it } from "vitest";
import { dayRange, localTime, MAX_RANGE_DAYS, todayInUlaanbaatar } from "./dates.ts";

describe("Ulaanbaatar days", () => {
  it("is already tomorrow in Ulaanbaatar at 16:00 UTC", () => {
    expect(todayInUlaanbaatar(new Date("2026-12-09T15:59:59Z"))).toBe("2026-12-09");
    expect(todayInUlaanbaatar(new Date("2026-12-09T16:00:00Z"))).toBe("2026-12-10");
  });

  it("covers whole local days, both ends inclusive", () => {
    expect(dayRange("2026-12-09", "2026-12-09")).toEqual({
      gte: "2026-12-08T16:00:00.000Z",
      lte: "2026-12-09T15:59:59.999Z",
    });
    expect(dayRange("2026-12-01", "2026-12-31").lte).toBe("2026-12-31T15:59:59.999Z");
  });

  it("refuses bad input", () => {
    expect(() => dayRange("2026-13-01", "2026-13-01")).toThrow(RangeError);
    expect(() => dayRange("2026-02-30", "2026-02-30")).toThrow("not a real date");
    expect(() => dayRange("2026-12-09", "2026-12-08")).toThrow("before");
    expect(() => dayRange("9 Dec", "9 Dec")).toThrow(RangeError);
  });

  it(`allows at most ${MAX_RANGE_DAYS} days`, () => {
    expect(() => dayRange("2026-09-01", "2026-11-30")).not.toThrow(); // 91 days
    expect(() => dayRange("2026-01-01", "2026-12-31")).toThrow(`At most ${MAX_RANGE_DAYS}`);
  });

  it("shows API timestamps in local time", () => {
    expect(localTime("2026-12-09T06:05:00Z")).toBe("2026-12-09 14:05");
  });
});
