// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { setGravity } from "@/ui/weightless/gravity";
import { Logo } from "./logo";

afterEach(cleanup);

describe("Logo", () => {
  it("is announced by the shop's full name, and its chair follows the gravity switch", () => {
    window.matchMedia ??= (() => ({ matches: false })) as unknown as typeof window.matchMedia;
    setGravity(false);
    const { rerender } = render(<Logo name="Hantesi-Mongolia" />);
    const chair = () => screen.getByRole("img", { name: "Hantesi-Mongolia" }).querySelector("path");
    expect(chair()?.style.transform).toContain("rotate");
    setGravity(true);
    rerender(<Logo name="Hantesi-Mongolia" />);
    expect(chair()?.style.transform).toBe("none");
  });
});
