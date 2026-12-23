import { mnt } from "@commerce/contracts";
import { describe, expect, it } from "vitest";
import { countryName, formatDate, formatMoney } from "./format";

describe("countryName", () => {
  it("gives the Mongolian name for a country code", () => {
    expect(countryName("MN", "Mongolia")).toBe("Монгол");
    expect(countryName("CN", "China")).toBe("Хятад");
  });

  it("falls back to the API's name when ICU has no name for the code", () => {
    // ICU echoes an unknown code back; the API's name is better than "XX".
    expect(countryName("XX", "Somewhere")).toBe("Somewhere");
  });
});

describe("formatMoney", () => {
  it("puts the narrow symbol after the number and no whitespace (mockup A)", () => {
    // Comma grouping, then the symbol, with no space between them.
    expect(formatMoney(mnt(1234567))).toBe("1,234,567₮");
  });

  it("keeps a zero amount as just the number and the symbol", () => {
    expect(formatMoney(mnt(0))).toBe("0₮");
  });

  it("keeps a minus sign in front", () => {
    expect(formatMoney(mnt(-5000))).toBe("-5,000₮");
  });

  it("has no whitespace character anywhere in the result", () => {
    expect(formatMoney(mnt(1234567))).not.toMatch(/\s/);
    expect(formatMoney(mnt(-5000))).not.toMatch(/\s/);
  });
});

describe("formatDate", () => {
  it("uses Asia/Ulaanbaatar (UTC+8): 20:00Z is already the next day", () => {
    expect(formatDate("2026-11-24T20:00:00Z", "long")).toContain("25");
    expect(formatDate("2026-11-24T10:00:00Z", "long")).toContain("24");
  });
  it("short and long differ", () => {
    expect(formatDate("2026-11-24T10:00:00Z", "short")).not.toBe(
      formatDate("2026-11-24T10:00:00Z", "long"),
    );
  });
});
