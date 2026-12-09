// Adapted from saleor-dashboard: src/extensions/messages.ts (BSD-3-Clause, Copyright (c) 2020-2021,
// Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's extension messages, limited to the pages we have (list, create, detail, tokens and
// their dialogs). The marketplace, manifest, plugin and webhook messages are left out.
import { defineMessages } from "react-intl";

export const headerTitles = defineMessages({
  addCustomExtension: {
    defaultMessage: "Add extension manually",
    description: "page title - creating custom app",
    id: "ecM5eL",
  },
  installedExtensions: {
    defaultMessage: "All installed",
    description: "page title",
    id: "VQvNZx",
  },
});

export const buttonLabels = defineMessages({
  activate: {
    defaultMessage: "Activate",
    description: "button",
    id: "+b3KCV",
  },
  copyToken: {
    defaultMessage: "Copy token",
    description: "button",
    id: "HVFq//",
  },
  create: {
    defaultMessage: "Create",
    description: "create service token, button",
    id: "isM94c",
  },
  createToken: {
    defaultMessage: "Create Token",
    description: "button",
    id: "RMB6fU",
  },
  deactivate: {
    defaultMessage: "Deactivate",
    description: "button",
    id: "gygOA1",
  },
  done: {
    defaultMessage: "Done",
    description: "button",
    id: "eOrLzG",
  },
  installManually: {
    defaultMessage: "Provide details manually",
    id: "+pGERa",
  },
});

export const formLabels = defineMessages({
  appName: {
    defaultMessage: "Extension Name",
    description: "extension form app name field label",
    id: "s3xi3B",
  },
  permissions: {
    defaultMessage: "Permissions",
    description: "extension form permissions section header",
    id: "PHT8z1",
  },
});

export const infoMessages = defineMessages({
  appDisabled: {
    defaultMessage: "Extension disabled. Activate the extension from the settings.",
    id: "qGwKT/",
  },
  defaultTokenWarning: {
    defaultMessage:
      "We've created your default token. Make sure to copy your new personal access token now. You won't be able to see it again.",
    id: "ixjvkM",
  },
  permissionsDescription: {
    defaultMessage:
      "Expand or restrict extension permissions to access certain part of Saleor system.",
    id: "kr1PlW",
  },
});

export const tokenMessages = defineMessages({
  copyFailed: {
    defaultMessage: "Failed to copy to clipboard",
    id: "ce5Hp1",
  },
  createDescription: {
    defaultMessage: "Access token is used to authenticate service accounts",
    id: "k0rGBI",
  },
  createHeader: {
    defaultMessage: "Create Token",
    description: "header",
    id: "T5nU7u",
  },
  noTokensFound: {
    defaultMessage: "No tokens found",
    id: "bsP4f3",
  },
  tokenKey: {
    defaultMessage: "Key",
    description: "custom app token key",
    id: "MAsLIT",
  },
  tokenLabel: {
    defaultMessage: "Token",
    id: "5ZxAiY",
  },
  tokenNote: {
    defaultMessage: "Token Note",
    id: "0DRBjg",
  },
  tokensTitle: {
    defaultMessage: "Tokens",
    description: "header",
    id: "0Mg8o5",
  },
  unknownName: {
    defaultMessage: "(unknown)",
    description: "custom app tokens list - missing token name",
    id: "FmeBxD",
  },
  saveTokenWarning: {
    defaultMessage: "Make sure to save token, you won't be able to see it again.",
    id: "CiWUaq",
  },
});

export const messages = defineMessages({
  extensionName: {
    defaultMessage: "Extension Name",
    description: "Installed extensions column name",
    id: "7jxSx8",
  },
  noExtensionsInstalled: {
    defaultMessage: "No extensions installed yet",
    id: "6C1RWA",
  },
});

export const notifyMessages = defineMessages({
  appActivated: {
    defaultMessage: "Extension activated",
    description: "snackbar text",
    id: "0iZ6Ds",
  },
  appCreated: {
    defaultMessage: "App created",
    id: "GyXEWS",
  },
  appDeactivated: {
    defaultMessage: "Extension deactivated",
    description: "snackbar text",
    id: "UpgLo/",
  },
  appSettingsUpdated: {
    defaultMessage: "App settings updated",
    id: "gOiREw",
  },
  extensionRemoved: {
    defaultMessage: "Extension removed",
    description: "extensions list has been removed",
    id: "q3IT3J",
  },
});

// Saleor's getCustomAppErrorMessage descriptors (src/extensions/messages.ts), limited to the codes
// our API returns.
export const appErrorMessages = defineMessages({
  genericError: {
    defaultMessage: "An unexpected error occurred while saving the extension.",
    id: "uwO3oC",
  },
  invalidPermission: {
    defaultMessage: "Extension requested permissions that are not available in Saleor.",
    id: "tI7/Ib",
  },
  outOfScopePermission: {
    defaultMessage: "You can't give this extension permissions you don't have.",
    id: "+djx5u",
  },
  required: {
    defaultMessage: "A required field is missing in the request.",
    id: "JiUAB0",
  },
});

export const dialogMessages = defineMessages({
  activateAppTitle: {
    defaultMessage: "Activate Extension",
    description: "dialog header",
    id: "cEO6Yx",
  },
  activateNamedApp: {
    defaultMessage:
      "Are you sure you want to activate {name}? Activating will start gathering events.",
    description: "activate app",
    id: "JbUg2b",
  },
  deactivateAppTitle: {
    defaultMessage: "Deactivate Extension",
    description: "dialog header",
    id: "RmEeMP",
  },
  deactivateNamedApp: {
    defaultMessage:
      "Are you sure you want to disable {name}? Your data will be kept until you reactivate the extension.",
    description: "deactivate named app",
    id: "aC7AjR",
  },
  deleteAppQuestion: {
    defaultMessage: "Are you sure you want to delete this extension?",
    description: "delete app",
    id: "S8ew6Q",
  },
  deleteAppTitle: {
    defaultMessage: "Delete Extension",
    description: "dialog header",
    id: "QdanQw",
  },
  deleteAppWarning: {
    defaultMessage:
      "Be extra careful with taxes and payment extensions, ensure your configuration selects other extension to be used",
    id: "1Znp5B",
  },
  deleteLocalApp: {
    defaultMessage:
      "By deleting this extension, you will delete all the data and webhooks regarding this extension.",
    description: "delete custom app",
    id: "8/PQ07",
  },
  deleteLocalNamedApp: {
    defaultMessage:
      "By deleting {name}, you will delete all the data and webhooks regarding this extension.",
    description: "delete custom app",
    id: "vYMZxh",
  },
  deleteTokenQuestion: {
    defaultMessage: "Are you sure you want to delete token {token}?",
    description: "delete token",
    id: "2VSP8C",
  },
  deleteTokenTitle: {
    defaultMessage: "Delete Token",
    description: "dialog title",
    id: "quV5zH",
  },
});
