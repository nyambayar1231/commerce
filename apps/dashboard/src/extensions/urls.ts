// Adapted from saleor-dashboard: src/extensions/urls.ts (BSD-3-Clause, Copyright (c) 2020-2021,
// Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// The custom-extension paths and dialogs, with Saleor's paths: the list at /extensions, the create
// page at /extensions/custom/add and the detail page at /extensions/custom/:id. Only the dialogs
// our pages have are kept (`id` names the token a remove-token dialog deletes); manifest apps,
// plugins and webhooks are out of scope (PLAN M20.3).

const extensionsSection = "/extensions";

export const extensionsListPath = extensionsSection;

export const addCustomExtensionPath = `${extensionsSection}/custom/add`;

export const customExtensionPath = (id: string): string =>
  `${extensionsSection}/custom/${encodeURIComponent(id)}`;

// Saleor's CustomExtensionDetailsUrlDialog, without the webhook dialog.
export type CustomExtensionUrlDialog =
  | "create-token"
  | "remove-token"
  | "app-activate"
  | "app-deactivate"
  | "app-delete";

export interface CustomExtensionUrlQueryParams {
  action?: CustomExtensionUrlDialog;
  /** The token a `remove-token` dialog is about. */
  id?: string;
}

const DIALOGS: CustomExtensionUrlDialog[] = [
  "create-token",
  "remove-token",
  "app-activate",
  "app-deactivate",
  "app-delete",
];

const queryEntries = (params: Record<string, string | undefined>): [string, string][] =>
  Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => [key, value as string]);

export const customExtensionUrl = (id: string, params?: CustomExtensionUrlQueryParams): string => {
  const query = new URLSearchParams(queryEntries({ ...params })).toString();

  return `${customExtensionPath(id)}${query ? `?${query}` : ""}`;
};

export const parseCustomExtensionUrl = (search: URLSearchParams): CustomExtensionUrlQueryParams => {
  const action = search.get("action");
  const tokenId = search.get("id");

  return {
    action:
      action && (DIALOGS as string[]).includes(action)
        ? (action as CustomExtensionUrlDialog)
        : undefined,
    // Saleor's dialogs keep the token's id in the URL only while remove-token is open.
    id: action === "remove-token" && tokenId ? tokenId : undefined,
  };
};
