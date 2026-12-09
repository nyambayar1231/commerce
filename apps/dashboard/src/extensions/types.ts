// The shared shapes of the extensions pages.
import type { PermissionEnum } from "../graphql/types.generated";

/** A permission the signed-in staff member holds, offered on the create and details pages. */
export interface AppPermissionOption {
  code: PermissionEnum;
  name: string;
}
