// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "../../../components/Locale/Locale";
import { type ExtensionListItem, ExtensionsListPage } from "./ExtensionsListPage";

afterEach(cleanup);

const byTestId = <T extends Element>(id: string): T => {
  const element = document.querySelector<T>(`[data-test-id="${id}"]`);
  if (!element) throw new Error(`no element with data-test-id="${id}"`);
  return element;
};

const apps: ExtensionListItem[] = [
  { id: "QXBwOjE=", name: "Order sync", isActive: true },
  { id: "QXBwOjI=", name: "Stock alerts", isActive: false },
];

const renderPage = (props: Partial<Parameters<typeof ExtensionsListPage>[0]> = {}) => {
  const onAdd = vi.fn();

  render(
    <LocaleProvider>
      <MemoryRouter>
        <ExtensionsListPage apps={apps} loading={false} onAdd={onAdd} {...props} />
      </MemoryRouter>
    </LocaleProvider>,
  );

  return { onAdd };
};

describe("ExtensionsListPage", () => {
  it("shows Saleor's header and every app by name", () => {
    renderPage();

    expect(screen.getByText("Extensions")).toBeTruthy();
    expect(screen.getByText("All installed")).toBeTruthy();
    expect(screen.getByText("Extension Name")).toBeTruthy();
    expect(screen.getByText("Order sync")).toBeTruthy();
    expect(screen.getByText("Stock alerts")).toBeTruthy();
  });

  it("links each app to its page and marks only inactive apps", () => {
    renderPage();

    const links = document.querySelectorAll<HTMLAnchorElement>(
      '[data-test-id="extension-row-name"]',
    );

    expect(links).toHaveLength(2);
    expect(links[0]?.getAttribute("href")).toBe("/extensions/custom/QXBwOjE%3D");
    expect(links[1]?.getAttribute("href")).toBe("/extensions/custom/QXBwOjI%3D");
    expect(
      screen.getAllByText("Extension disabled. Activate the extension from the settings."),
    ).toHaveLength(1);
  });

  it("shows the empty state and the manual-create button", () => {
    const { onAdd } = renderPage({ apps: [] });

    expect(screen.getByText("No extensions installed yet")).toBeTruthy();
    fireEvent.click(byTestId("add-extension"));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});
