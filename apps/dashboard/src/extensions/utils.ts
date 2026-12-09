// Adapted from saleor-dashboard: src/extensions/utils.tsx (BSD-3-Clause, Copyright (c) 2020-2021,
// Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's getCustomAppErrorMessage, limited to the AppError codes our API returns. An
// OUT_OF_SCOPE_PERMISSION error names the permissions the grantor lacks; they're listed after
// Saleor's sentence.
import type { IntlShape } from "react-intl";

import type { User } from "../auth/AuthProvider";
import type { AppErrorFragment } from "../graphql/types.generated";
import { appErrorMessages } from "./messages";
import type { AppPermissionOption } from "./types";

/**
 * The permissions a staff member may grant to an app: the ones they hold, without MANAGE_APPS
 * (the API refuses it, AppErrorCode.INVALID_PERMISSION), by name as Saleor lists them.
 */
export const getGrantablePermissions = (user: User | null): AppPermissionOption[] =>
  (user?.userPermissions ?? [])
    .filter((permission) => permission.code !== "MANAGE_APPS")
    .map((permission) => ({ code: permission.code, name: permission.name }))
    .sort((left, right) => left.name.localeCompare(right.name));

export const getAppErrorMessage = (
  error: AppErrorFragment | undefined,
  intl: IntlShape,
): string | undefined => {
  if (!error) {
    return undefined;
  }

  switch (error.code) {
    case "INVALID_PERMISSION":
      return intl.formatMessage(appErrorMessages.invalidPermission);
    case "OUT_OF_SCOPE_PERMISSION": {
      const message = intl.formatMessage(appErrorMessages.outOfScopePermission);

      return error.permissions?.length ? `${message} ${error.permissions.join(", ")}` : message;
    }
    case "REQUIRED":
      return intl.formatMessage(appErrorMessages.required);
    default:
      return intl.formatMessage(appErrorMessages.genericError);
  }
};
