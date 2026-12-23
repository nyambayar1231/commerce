// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LineThumbnail } from "./line-thumbnail";

// The cart line's well (system.md §6, §8): the photo, or the `Image` icon and no text when there
// is none — never a blank grey box.

const image = {
  src: "https://img.example/128.webp",
  srcSet: "https://img.example/128.webp 128w, https://img.example/256.webp 256w",
  alt: "Демо пүүз",
};

afterEach(() => {
  cleanup();
});

describe("LineThumbnail", () => {
  it("renders the photo in the well", () => {
    const { container } = render(
      <LineThumbnail image={image} productName="Цахилгаан данх" className="h-24 w-20" />,
    );
    const img = screen.getByRole("img", { name: "Демо пүүз" });
    expect(img.getAttribute("src")).toBe(image.src);
    expect(container.querySelector("svg")).toBeNull();
    expect(container.textContent).toBe("");
  });

  it("renders a drawn object of the same kind and no text without a photo", () => {
    const { container } = render(
      <LineThumbnail image={null} productName="Цахилгаан данх" className="h-32 w-24" />,
    );
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("img[aria-hidden=true][data-object=kettle]")).toBeTruthy();
    expect(container.textContent).toBe("");
  });
});
