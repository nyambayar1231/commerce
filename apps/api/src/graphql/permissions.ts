import { GraphQLError } from "graphql";
import type { Permission } from "../modules/identity/index.ts";
import type { Context } from "./context.ts";

// The staff permission check (ARCHITECTURE.md §8). Every guarded field and mutation calls it at
// the top of its resolver, in plain sight (deliberately not a Pothos auth plugin):
//
//   resolve: async (_parent, args, ctx) => {
//     await requirePermission(ctx, "MANAGE_STAFF");
//     ...
//   }
//
// As Saleor's `one_of_permissions_or_auth_filter_required`: the user needs ANY ONE of the listed
// permissions. A denial is a top-level GraphQL error (not a payload error), with Saleor's message
// and `extensions.exception.code` (../saleor-core/saleor/core/exceptions.py PermissionDenied,
// saleor/graphql/utils/__init__.py format_error). Yoga doesn't mask a GraphQLError.

// Saleor also lists its authorization filters: OWNER for a resource the user owns,
// AUTHENTICATED_USER for anything a logged-in user may do.
export type AuthorizationFilter = "OWNER" | "AUTHENTICATED_USER";

export function permissionDenied(
  permissions: readonly (Permission | AuthorizationFilter)[],
): GraphQLError {
  return new GraphQLError(
    `To access this path, you need one of the following permissions: ${permissions.join(", ")}`,
    { extensions: { exception: { code: "PermissionDenied" } } },
  );
}

/**
 * True when the requestor, a staff user or an app (ADR-0017), holds ANY ONE of `codes`. The one
 * place that rule lives; `requirePermission` and the visibility checks use it.
 */
export async function hasPermission(
  ctx: Pick<Context, "user" | "app" | "permissions">,
  ...codes: [Permission, ...Permission[]]
): Promise<boolean> {
  // Only staff hold permissions (group membership is staff-only); this keeps a customer out even
  // if that invariant were ever broken. An app holds exactly its own permissions.
  if (!ctx.user?.isStaff && ctx.app === null) return false;
  const granted = await ctx.permissions();
  return codes.some((code) => granted.includes(code));
}

export async function requirePermission(
  ctx: Pick<Context, "user" | "app" | "permissions">,
  ...required: [Permission, ...Permission[]]
): Promise<void> {
  if (await hasPermission(ctx, ...required)) return;
  throw permissionDenied(required);
}
