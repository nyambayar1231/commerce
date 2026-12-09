// Public surface of the `app` module (ARCHITECTURE.md §2, ADR-0017): local apps and their
// query-only Bearer tokens.

export type {
  AppCreateResult,
  AppError,
  AppErrorCode,
  AppInput,
  AppResult,
  AppRow,
  AppTokenCreateResult,
  AppTokenResult,
  AppTokenRow,
  Grantor,
} from "./apps.ts";
export {
  createApp,
  createAppToken,
  deleteApp,
  deleteAppToken,
  getApp,
  getAppToken,
  listApps,
  listAppTokens,
  setAppActive,
  updateApp,
} from "./apps.ts";
export type { AppRequestor } from "./tokens.ts";
export { generateAppToken, getAppByToken, getAppPermissions, hashAppToken } from "./tokens.ts";
