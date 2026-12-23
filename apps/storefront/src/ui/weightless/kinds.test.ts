import { describe, expect, it } from "vitest";
import { categoryObjectKind, objectKind } from "./kinds";

describe("objectKind", () => {
  it.each([
    ["Цахилгаан данх 1.7л, зэвэрдэггүй ган", "kettle"],
    ["Угаалгын машин 9кг", "washer"],
    ["Тоос сорогч утасгүй", "vacuum"],
    ["Будаа агшаагч тогоо", "cooker"],
    ["Тогоо 28 см", "pan"],
    ["Ханын цаг", "clock"],
    ["Шаазан аяга, гүн", "bowl"],
    ["RAF талх шарагч", "toaster"],
    ["Хантеси хайруулын таваг - гүнзгий", "pan"],
  ])("draws %s as a %s", (name, kind) => {
    expect(objectKind(name)).toBe(kind);
  });

  it.each([
    "Талхны сав өнгөтэй",
    "Хувцас хатаагч шаттай",
    "Шал угаагчний дан гар",
    "Аяган миксер - HS-960",
    "Мөс хөлдөөгч",
  ])("draws a parcel for %s, whose words only sound like another object", (name) => {
    expect(objectKind(name)).toBe("box");
  });

  it("draws a parcel when no word fits, never a wrong object", () => {
    expect(objectKind("Хөнжил, намрын")).toBe("box");
    expect(objectKind("Цагаан даавуу")).toBe("box");
  });
});

describe("categoryObjectKind", () => {
  it("looks at the children when the category's own name says nothing", () => {
    const node = { name: "Бусад", children: [{ name: "Ус буцалгагч", children: [] }] };
    expect(categoryObjectKind(node)).toBe("kettle");
  });

  it("is null when nothing fits", () => {
    expect(categoryObjectKind({ name: "Ном", children: [] })).toBeNull();
  });
});
