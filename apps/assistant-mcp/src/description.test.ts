import { describe, expect, it } from "vitest";
import { descriptionText } from "./description.ts";

const doc = (blocks: unknown[]) => JSON.stringify({ time: 1, blocks });

describe("descriptionText", () => {
  it("joins paragraphs, headings and list items without tags or entities", () => {
    const json = doc([
      { type: "header", data: { text: "Akira", level: 2 } },
      { type: "paragraph", data: { text: "Хурдан <b>агшаана</b> &amp; хадгална.<br>3 л" } },
      { type: "list", data: { style: "unordered", items: ["Нэг", { content: "Хоёр" }] } },
    ]);
    expect(descriptionText(json)).toBe("Akira Хурдан агшаана & хадгална. 3 л Нэг Хоёр");
  });

  it("cuts long text at a word boundary", () => {
    const json = doc([{ type: "paragraph", data: { text: "word ".repeat(100) } }]);
    const text = descriptionText(json, 30);
    expect(text).toBe("word word word word word word…");
  });

  it("gives null for empty, missing or malformed descriptions", () => {
    expect(descriptionText(null)).toBeNull();
    expect(descriptionText("")).toBeNull();
    expect(descriptionText("not json")).toBeNull();
    expect(descriptionText(doc([]))).toBeNull();
    expect(descriptionText(JSON.stringify({ blocks: "x" }))).toBeNull();
  });
});
