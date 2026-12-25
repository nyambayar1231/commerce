// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "../../../components/Locale/Locale";
import type { ProductErrorFragment } from "../../../graphql/types.generated";
import { CreateProductDialog } from "./CreateProductDialog";

// The category picker normally queries Apollo; the dialog test only cares that its selection
// reaches onSubmit.
vi.mock("../../../searches/useCategorySearch", () => ({
  useCategorySearch: () => ({
    categories: [{ value: "Q2F0ZWdvcnk6MQ==", label: "Shoes" }],
    loading: false,
    hasNextPage: false,
    search: () => {},
    loadMore: () => {},
  }),
}));

afterEach(cleanup);

const renderDialog = (
  props: Partial<Parameters<typeof CreateProductDialog>[0]> = {},
  onSubmit = vi.fn(async () => [] as ProductErrorFragment[]),
) => {
  render(
    <LocaleProvider>
      <CreateProductDialog
        open
        confirmButtonState="default"
        errors={[]}
        onClose={() => {}}
        onSubmit={onSubmit}
        {...props}
      />
    </LocaleProvider>,
  );
  return onSubmit;
};

// Saleor tags elements with `data-test-id` (not Testing Library's `data-testid`); the modal renders
// in a portal, so query the whole document.
const byTestId = <T extends Element>(id: string): T => {
  const element = document.querySelector<T>(`[data-test-id="${id}"]`);
  if (!element) throw new Error(`no element with data-test-id="${id}"`);
  return element;
};
const nameInput = () => byTestId<HTMLInputElement>("product-name-input");
const categoryInput = () => byTestId<HTMLInputElement>("product-category");
const priceInput = () => byTestId<HTMLInputElement>("product-price-input");
const onlineStoreCheckbox = () =>
  byTestId<HTMLElement>("create-online-store").querySelector<HTMLButtonElement>(
    '[role="checkbox"]',
  ) as HTMLButtonElement;
const wholesaleStoreCheckbox = () =>
  byTestId<HTMLElement>("create-wholesale-store").querySelector<HTMLButtonElement>(
    '[role="checkbox"]',
  ) as HTMLButtonElement;
const createButton = () => byTestId<HTMLButtonElement>("submit");

const selectCategory = async () => {
  fireEvent.focus(categoryInput());
  fireEvent.click(categoryInput());
  fireEvent.click(await screen.findByText("Shoes"));
};

describe("CreateProductDialog", () => {
  it("shows the title, description and fields", () => {
    renderDialog();

    expect(screen.getByText("Create product")).toBeTruthy();
    expect(
      screen.getByText(
        "New products get one variant at this price. You can add more variants after creating it.",
      ),
    ).toBeTruthy();
    expect(screen.getByText("Name")).toBeTruthy();
    expect(screen.getByText("Category")).toBeTruthy();
    expect(screen.getByText("Price")).toBeTruthy();
    expect(screen.getByText("MNT")).toBeTruthy();
    expect(screen.getByText("Sales channels")).toBeTruthy();
    expect(screen.getByText("Online store")).toBeTruthy();
    expect(screen.getByText("Wholesale store")).toBeTruthy();
    expect(onlineStoreCheckbox().getAttribute("aria-checked")).toBe("false");
    expect(wholesaleStoreCheckbox().getAttribute("aria-checked")).toBe("true");
  });

  it("keeps Create disabled until name, category and price are set", async () => {
    renderDialog();

    expect(createButton().disabled).toBe(true);
    fireEvent.change(nameInput(), { target: { value: "   " } });
    expect(createButton().disabled).toBe(true);
    fireEvent.change(nameInput(), { target: { value: "Boots" } });
    expect(createButton().disabled).toBe(true);
    fireEvent.change(priceInput(), { target: { value: "15000" } });
    expect(createButton().disabled).toBe(true);
    await selectCategory();
    expect(createButton().disabled).toBe(false);
    fireEvent.change(priceInput(), { target: { value: "  " } });
    expect(createButton().disabled).toBe(true);
  });

  it("submits the trimmed name, the selected category and the price", async () => {
    const onSubmit = renderDialog();

    fireEvent.change(nameInput(), { target: { value: "  Winter boots  " } });
    fireEvent.change(priceInput(), { target: { value: " 15000 " } });
    await selectCategory();

    fireEvent.click(createButton());

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Winter boots",
      category: "Q2F0ZWdvcnk6MQ==",
      price: "15000",
      isPublished: false,
      isWholesale: true,
    });
  });

  it("sends the chosen online and wholesale stores", async () => {
    const onSubmit = renderDialog();

    fireEvent.change(nameInput(), { target: { value: "Boots" } });
    fireEvent.change(priceInput(), { target: { value: "15000" } });
    await selectCategory();
    fireEvent.click(onlineStoreCheckbox());
    fireEvent.click(wholesaleStoreCheckbox());
    fireEvent.click(createButton());

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Boots",
      category: "Q2F0ZWdvcnk6MQ==",
      price: "15000",
      isPublished: true,
      isWholesale: false,
    });
  });

  it("shows the API's name error on the name input", async () => {
    const errors: ProductErrorFragment[] = [
      {
        __typename: "ProductError",
        code: "REQUIRED",
        field: "name",
        message: "This field is required.",
      },
    ];
    renderDialog(
      {},
      vi.fn(async () => errors),
    );

    fireEvent.change(nameInput(), { target: { value: "Boots" } });
    fireEvent.change(priceInput(), { target: { value: "15000" } });
    await selectCategory();
    fireEvent.click(createButton());

    expect(await screen.findByText("This field is required")).toBeTruthy();
  });

  it("shows the API's price error on the price input", async () => {
    const errors: ProductErrorFragment[] = [
      {
        __typename: "ProductError",
        code: "REQUIRED",
        field: "price",
        message: "This field is required.",
      },
    ];
    renderDialog(
      {},
      vi.fn(async () => errors),
    );

    fireEvent.change(nameInput(), { target: { value: "Boots" } });
    fireEvent.change(priceInput(), { target: { value: "15000" } });
    await selectCategory();
    fireEvent.click(createButton());

    expect(await screen.findByText("This field is required")).toBeTruthy();
  });
});
