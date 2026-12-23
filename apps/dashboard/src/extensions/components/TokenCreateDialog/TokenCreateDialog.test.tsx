// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "../../../components/Locale/Locale";
import { TokenCreateDialog } from "./TokenCreateDialog";

afterEach(cleanup);

const byTestId = <T extends Element>(id: string): T => {
  const element = document.querySelector<T>(`[data-test-id="${id}"]`);
  if (!element) throw new Error(`no element with data-test-id="${id}"`);
  return element;
};

const renderDialog = (props: Partial<Parameters<typeof TokenCreateDialog>[0]> = {}) => {
  const onClose = vi.fn();
  const onCreate = vi.fn();

  render(
    <LocaleProvider>
      <TokenCreateDialog
        confirmButtonState="default"
        open
        onClose={onClose}
        onCreate={onCreate}
        {...props}
      />
    </LocaleProvider>,
  );

  return { onClose, onCreate };
};

describe("TokenCreateDialog", () => {
  it("asks for the token's note and creates it", () => {
    const { onCreate } = renderDialog();

    expect(screen.getByText("Create Token")).toBeTruthy();
    expect(screen.getByText("Access token is used to authenticate service accounts")).toBeTruthy();
    expect(byTestId<HTMLButtonElement>("submit").disabled).toBe(true);

    fireEvent.change(byTestId<HTMLInputElement>("token-name-input"), {
      target: { value: "  Storefront  " },
    });
    fireEvent.click(byTestId("submit"));

    expect(onCreate).toHaveBeenCalledWith("Storefront");
  });

  it("shows the created token once with the warning and a copy button", () => {
    const { onClose } = renderDialog({ token: "shpat_1234abcd" });

    expect(
      screen.getByText("Make sure to save token, you won't be able to see it again."),
    ).toBeTruthy();
    expect(screen.getByText("shpat_1234abcd")).toBeTruthy();
    expect(byTestId("copy-token")).toBeTruthy();

    fireEvent.click(byTestId("done"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
