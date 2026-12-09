// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "../../../components/Locale/Locale";
import { SavebarRefProvider, useSavebarRef } from "../../../components/Savebar/SavebarRefContext";
import type { AppErrorFragment } from "../../../graphql/types.generated";
import { ThemeProvider } from "../../../theme/provider";
import { AddCustomExtensionPage } from "./AddCustomExtensionPage";

afterEach(cleanup);

// The app's layout gives the Savebar its portal target; here a plain div does.
const SavebarAnchor = () => {
  const { setAnchor } = useSavebarRef();

  return <div ref={setAnchor} />;
};

const byTestId = <T extends Element>(id: string): T => {
  const element = document.querySelector<T>(`[data-test-id="${id}"]`);
  if (!element) throw new Error(`no element with data-test-id="${id}"`);
  return element;
};

const permissions = [
  { code: "MANAGE_ORDERS" as const, name: "Manage orders" },
  { code: "MANAGE_PRODUCTS" as const, name: "Manage products" },
];

const renderPage = (
  props: Partial<Parameters<typeof AddCustomExtensionPage>[0]> = {},
  onSubmit = vi.fn(async () => [] as AppErrorFragment[]),
) => {
  render(
    <ThemeProvider>
      <LocaleProvider>
        <SavebarRefProvider>
          <SavebarAnchor />
          <MemoryRouter>
            <AddCustomExtensionPage
              permissions={permissions}
              disabled={false}
              errors={[]}
              saveButtonBar="default"
              onSubmit={onSubmit}
              {...props}
            />
          </MemoryRouter>
        </SavebarRefProvider>
      </LocaleProvider>
    </ThemeProvider>,
  );

  return onSubmit;
};

const nameInput = () => byTestId<HTMLInputElement>("app-name-input");
const saveButton = () => byTestId<HTMLButtonElement>("button-bar-confirm");

describe("AddCustomExtensionPage", () => {
  it("shows Saleor's title, the name field and the offered permissions", () => {
    renderPage();

    expect(screen.getByText("Add extension manually")).toBeTruthy();
    expect(screen.getByText("Extension Information")).toBeTruthy();
    expect(screen.getByText("Permissions")).toBeTruthy();
    expect(screen.getByText("Manage orders")).toBeTruthy();
    expect(screen.getByText("Manage products")).toBeTruthy();
  });

  it("keeps Save disabled until the name has text", () => {
    renderPage();

    expect(saveButton().disabled).toBe(true);
    fireEvent.change(nameInput(), { target: { value: "   " } });
    expect(saveButton().disabled).toBe(true);
    fireEvent.change(nameInput(), { target: { value: "Order sync" } });
    expect(saveButton().disabled).toBe(false);
  });

  it("submits the trimmed name and the checked permissions", async () => {
    const onSubmit = renderPage();

    fireEvent.change(nameInput(), { target: { value: "  Order sync  " } });
    fireEvent.click(byTestId("permission-MANAGE_ORDERS"));
    fireEvent.click(saveButton());

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Order sync",
      permissions: ["MANAGE_ORDERS"],
    });
  });

  it("shows an out-of-scope permission error with the permissions it names", () => {
    renderPage({
      errors: [
        {
          __typename: "AppError",
          code: "OUT_OF_SCOPE_PERMISSION",
          field: "permissions",
          message: "You can't add permission that you don't have.",
          permissions: ["MANAGE_PRODUCTS"],
        },
      ],
    });

    expect(
      screen.getByText("You can't give this extension permissions you don't have. MANAGE_PRODUCTS"),
    ).toBeTruthy();
  });
});
