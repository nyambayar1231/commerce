import { GraphQLError } from "graphql";
import { builder } from "../../graphql/builder.ts";
import type { Context } from "../../graphql/context.ts";
import { fromGlobalId } from "../../graphql/globalId.ts";
import { isEdgesRequested, validatePagination } from "../../graphql/pagination.ts";
import { permissionDenied, requirePermission } from "../../graphql/permissions.ts";
import { DateTime } from "../../graphql/scalars.ts";
import { PermissionEnum, PermissionType } from "../identity/graphql.ts";
import {
  type AppError,
  type AppRow,
  type AppTokenRow,
  createApp,
  createAppToken,
  deleteApp,
  deleteAppToken,
  getApp,
  getAppPermissions,
  listApps,
  listAppTokens,
  setAppActive,
  updateApp,
} from "./index.ts";

// Saleor's App, AppToken, queries and mutations (saleor/graphql/app/), for local apps only
// (ADR-0017). Every field needs MANAGE_APPS and a staff user: an app token never reaches them.

const PERMISSION = "Requires one of the following permissions: MANAGE_APPS.";

/** Only a staff user holding MANAGE_APPS; an app is refused whatever it holds. */
async function requireAppManager(ctx: Context): Promise<void> {
  if (ctx.user === null) throw permissionDenied(["MANAGE_APPS"]);
  await requirePermission(ctx, "MANAGE_APPS");
}

const AppType = builder.objectRef<AppRow>("App");
const AppTokenType = builder.objectRef<AppTokenRow>("AppToken");

builder.node(AppTokenType, {
  id: { resolve: (token) => token.id, description: "The ID of the app token." },
  description: "Represents token data.",
  fields: (t) => ({
    name: t.string({
      nullable: true,
      description: "Name of the authenticated token.",
      resolve: (token) => token.name,
    }),
    authToken: t.string({
      nullable: true,
      description: "Last 4 characters of the token.",
      resolve: (token) => token.tokenLast4,
    }),
  }),
});

builder.node(AppType, {
  id: { resolve: (app) => app.id, description: "The ID of the app." },
  description: "Represents app data.",
  fields: (t) => ({
    name: t.string({ nullable: true, description: "Name of the app.", resolve: (a) => a.name }),
    isActive: t.boolean({
      nullable: true,
      description: "Determine if app will be set active or not.",
      resolve: (app) => app.isActive,
    }),
    created: t.field({
      type: DateTime,
      nullable: true,
      description: "The date and time when the app was created.",
      resolve: (app) => app.createdAt,
    }),
    permissions: t.field({
      type: [PermissionType],
      nullable: { list: true, items: false },
      description: "List of the app's permissions.",
      resolve: (app, _args, ctx) => getAppPermissions(ctx.db, app.id),
    }),
    tokens: t.field({
      type: [AppTokenType],
      nullable: { list: true, items: false },
      description: `Last 4 characters of the tokens. ${PERMISSION}`,
      resolve: async (app, _args, ctx) => {
        await requireAppManager(ctx);
        return listAppTokens(ctx.db, app.id);
      },
    }),
  }),
});

// Saleor's AppCountableConnection / AppCountableEdge.
const AppConnection = builder.connectionObject(
  {
    type: AppType,
    name: "AppCountableConnection",
    fields: (t) => ({
      totalCount: t.int({
        nullable: true,
        description: "A total count of items in the collection.",
        resolve: (connection) => (connection as unknown as { totalCount: number }).totalCount,
      }),
    }),
  },
  { name: "AppCountableEdge" },
);

const encodeCursor = (app: AppRow) => Buffer.from(app.id).toString("base64");

/** Pages the (small, name-ordered) list of apps in memory; the cursor is the app's id. */
function pageOfApps(
  rows: AppRow[],
  page: {
    first?: number | null;
    after?: string | null;
    last?: number | null;
    before?: string | null;
  },
) {
  const indexOf = (cursor: string) => {
    const index = rows.findIndex((row) => encodeCursor(row) === cursor);
    if (index === -1) throw new GraphQLError("Received cursor is invalid.");
    return index;
  };
  let start = 0;
  let end = rows.length;
  if (page.first) {
    start = page.after ? indexOf(page.after) + 1 : 0;
    end = Math.min(rows.length, start + page.first);
  } else if (page.last) {
    end = page.before ? indexOf(page.before) : rows.length;
    start = Math.max(0, end - page.last);
  } else {
    end = 0;
  }
  const slice = rows.slice(start, end);
  const edges = slice.map((node) => ({ cursor: encodeCursor(node), node }));
  return {
    totalCount: rows.length,
    edges,
    pageInfo: {
      hasNextPage: end < rows.length,
      hasPreviousPage: start > 0,
      startCursor: edges[0]?.cursor ?? null,
      endCursor: edges.at(-1)?.cursor ?? null,
    },
  };
}

builder.queryField("apps", (t) =>
  t.connection(
    {
      type: AppType,
      nullable: true,
      description: `List of the apps. ${PERMISSION}`,
      resolve: async (_parent, args, ctx, info) => {
        await requireAppManager(ctx);
        const page = validatePagination("apps", args, isEdgesRequested(info));
        return pageOfApps(await listApps(ctx.db), page);
      },
    },
    AppConnection,
  ),
);

builder.queryField("app", (t) =>
  t.field({
    type: AppType,
    nullable: true,
    description: `Look up an app by ID. ${PERMISSION}`,
    args: { id: t.arg.id({ required: true, description: "ID of the app." }) },
    resolve: async (_parent, { id }, ctx) => {
      await requireAppManager(ctx);
      return getApp(ctx.db, fromGlobalId("App", String(id)));
    },
  }),
);

export const AppErrorCode = builder.enumType("AppErrorCode", {
  values: [
    "INVALID",
    "INVALID_PERMISSION",
    "NOT_FOUND",
    "OUT_OF_SCOPE_PERMISSION",
    "REQUIRED",
  ] as const,
});

const AppErrorType = builder.objectRef<AppError>("AppError").implement({
  description: "Represents an error in the input of a mutation.",
  fields: (t) => ({
    field: t.exposeString("field", {
      nullable: true,
      description:
        "Name of a field that caused the error. A value of `null` indicates that the error " +
        "isn't associated with a particular field.",
    }),
    message: t.exposeString("message", { description: "The error message." }),
    code: t.field({
      type: AppErrorCode,
      description: "The error code.",
      resolve: (error) => error.code,
    }),
    permissions: t.field({
      type: [PermissionEnum],
      nullable: { list: true, items: false },
      description: "List of permissions which causes the error.",
      resolve: (error) => error.permissions,
    }),
  }),
});

const AppInput = builder.inputType("AppInput", {
  fields: (t) => ({
    name: t.string({ description: "Name of the app." }),
    permissions: t.field({
      type: [PermissionEnum],
      description: "List of permission code names to assign to this app.",
    }),
  }),
});

const AppTokenInput = builder.inputType("AppTokenInput", {
  fields: (t) => ({
    name: t.string({ description: "Name of the token." }),
    app: t.id({ required: true, description: "ID of app." }),
  }),
});

type Failure = { ok: false; errors: AppError[] };
type AppPayload = { app: AppRow | null; authToken: string | null; errors: AppError[] };
type TokenPayload = { appToken: AppTokenRow | null; authToken: string | null; errors: AppError[] };

const appPayload = (result: Failure | { ok: true; app: AppRow; authToken?: string }): AppPayload =>
  result.ok
    ? { app: result.app, authToken: result.authToken ?? null, errors: [] }
    : { app: null, authToken: null, errors: result.errors };

const tokenPayload = (
  result: Failure | { ok: true; appToken: AppTokenRow; authToken?: string },
): TokenPayload =>
  result.ok
    ? { appToken: result.appToken, authToken: result.authToken ?? null, errors: [] }
    : { appToken: null, authToken: null, errors: result.errors };

/** An app payload type; `withToken` adds Saleor's one-time `authToken`. */
const appPayloadType = (name: string, description: string, withToken = false) =>
  builder.objectRef<AppPayload>(name).implement({
    description,
    fields: (t) => ({
      ...(withToken
        ? {
            authToken: t.string({
              nullable: true,
              description: "The newly created authentication token.",
              resolve: (p) => p.authToken,
            }),
          }
        : {}),
      app: t.field({ type: AppType, nullable: true, resolve: (p) => p.app }),
      errors: t.field({ type: [AppErrorType], resolve: (p) => p.errors }),
    }),
  });

const tokenPayloadType = (name: string, description: string, withToken = false) =>
  builder.objectRef<TokenPayload>(name).implement({
    description,
    fields: (t) => ({
      ...(withToken
        ? {
            authToken: t.string({
              nullable: true,
              description: "The newly created authentication token.",
              resolve: (p) => p.authToken,
            }),
          }
        : {}),
      appToken: t.field({ type: AppTokenType, nullable: true, resolve: (p) => p.appToken }),
      errors: t.field({ type: [AppErrorType], resolve: (p) => p.errors }),
    }),
  });

const AppCreate = appPayloadType("AppCreate", "Creates a new app.", true);
const AppUpdate = appPayloadType("AppUpdate", "Updates an existing app.");
const AppDelete = appPayloadType("AppDelete", "Deletes an app.");
const AppActivate = appPayloadType("AppActivate", "Activate the app.");
const AppDeactivate = appPayloadType("AppDeactivate", "Deactivate the app.");
const AppTokenCreate = tokenPayloadType("AppTokenCreate", "Creates a new token.", true);
const AppTokenDelete = tokenPayloadType("AppTokenDelete", "Deletes an authentication token.");

/** What the acting staff user may grant (superusers hold every permission). */
async function grantorOf(ctx: Context) {
  return { permissions: await ctx.permissions() };
}

const appIdArg = (t: Parameters<Parameters<typeof builder.mutationField>[1]>[0]) =>
  t.arg.id({ required: true, description: "ID of the app." });

builder.mutationField("appCreate", (t) =>
  t.field({
    type: AppCreate,
    description: `Creates a new app. ${PERMISSION}`,
    args: {
      input: t.arg({
        type: AppInput,
        required: true,
        description: "Fields required to create an app.",
      }),
    },
    resolve: async (_parent, { input }, ctx) => {
      await requireAppManager(ctx);
      return appPayload(
        await createApp(
          ctx.db,
          { name: input.name, permissions: input.permissions },
          await grantorOf(ctx),
        ),
      );
    },
  }),
);

builder.mutationField("appUpdate", (t) =>
  t.field({
    type: AppUpdate,
    description: `Updates an existing app. ${PERMISSION}`,
    args: {
      id: appIdArg(t),
      input: t.arg({
        type: AppInput,
        required: true,
        description: "Fields required to update an app.",
      }),
    },
    resolve: async (_parent, { id, input }, ctx) => {
      await requireAppManager(ctx);
      return appPayload(
        await updateApp(
          ctx.db,
          fromGlobalId("App", String(id)),
          { name: input.name, permissions: input.permissions },
          await grantorOf(ctx),
        ),
      );
    },
  }),
);

builder.mutationField("appDelete", (t) =>
  t.field({
    type: AppDelete,
    description: `Deletes an app. ${PERMISSION}`,
    args: { id: appIdArg(t) },
    resolve: async (_parent, { id }, ctx) => {
      await requireAppManager(ctx);
      return appPayload(await deleteApp(ctx.db, fromGlobalId("App", String(id))));
    },
  }),
);

builder.mutationField("appActivate", (t) =>
  t.field({
    type: AppActivate,
    description: `Activate the app. ${PERMISSION}`,
    args: { id: appIdArg(t) },
    resolve: async (_parent, { id }, ctx) => {
      await requireAppManager(ctx);
      return appPayload(await setAppActive(ctx.db, fromGlobalId("App", String(id)), true));
    },
  }),
);

builder.mutationField("appDeactivate", (t) =>
  t.field({
    type: AppDeactivate,
    description: `Deactivate the app. ${PERMISSION}`,
    args: { id: appIdArg(t) },
    resolve: async (_parent, { id }, ctx) => {
      await requireAppManager(ctx);
      return appPayload(await setAppActive(ctx.db, fromGlobalId("App", String(id)), false));
    },
  }),
);

builder.mutationField("appTokenCreate", (t) =>
  t.field({
    type: AppTokenCreate,
    description: `Creates a new token. ${PERMISSION}`,
    args: {
      input: t.arg({
        type: AppTokenInput,
        required: true,
        description: "Fields required to create a new auth token.",
      }),
    },
    resolve: async (_parent, { input }, ctx) => {
      await requireAppManager(ctx);
      return tokenPayload(
        await createAppToken(ctx.db, fromGlobalId("App", String(input.app)), input.name ?? ""),
      );
    },
  }),
);

builder.mutationField("appTokenDelete", (t) =>
  t.field({
    type: AppTokenDelete,
    description: `Deletes an authentication token assigned to app. ${PERMISSION}`,
    args: { id: t.arg.id({ required: true, description: "ID of an auth token to delete." }) },
    resolve: async (_parent, { id }, ctx) => {
      await requireAppManager(ctx);
      return tokenPayload(await deleteAppToken(ctx.db, fromGlobalId("AppToken", String(id))));
    },
  }),
);
