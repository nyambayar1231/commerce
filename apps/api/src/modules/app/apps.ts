import { type Executor, schema } from "@commerce/db";
import { asc, eq } from "drizzle-orm";
import { generateAppToken } from "./tokens.ts";

// Saleor's local apps (saleor/graphql/app/mutations/*, ADR-0017): create, update, delete,
// activate, deactivate and manage tokens. Errors are data (ADR-0006); an unknown id is a
// NOT_FOUND error, as in Saleor's app mutations.

type Permission = schema.Permission;

export type AppRow = typeof schema.app.$inferSelect;
export type AppTokenRow = typeof schema.appToken.$inferSelect;

// Saleor's AppErrorCode (saleor/app/error_codes.py), the codes we can produce.
export type AppErrorCode =
  | "INVALID"
  | "INVALID_PERMISSION"
  | "NOT_FOUND"
  | "OUT_OF_SCOPE_PERMISSION"
  | "REQUIRED";

export type AppError = {
  field: string | null;
  code: AppErrorCode;
  message: string;
  permissions: Permission[] | null;
};

const error = (
  field: string | null,
  code: AppErrorCode,
  message: string,
  permissions: Permission[] | null = null,
): AppError => ({ field, code, message, permissions });

/** What the acting staff user may hand out: their own effective permissions (Saleor's rule). */
export type Grantor = { permissions: readonly Permission[] };

export type AppInput = { name?: string | null; permissions?: readonly Permission[] | null };

type Failure = { ok: false; errors: AppError[] };
export type AppResult = { ok: true; app: AppRow } | Failure;
export type AppCreateResult = { ok: true; app: AppRow; authToken: string } | Failure;
export type AppTokenResult = { ok: true; appToken: AppTokenRow } | Failure;
export type AppTokenCreateResult = { ok: true; appToken: AppTokenRow; authToken: string } | Failure;

const notFound = (field: string, what: string): Failure => ({
  ok: false,
  errors: [error(field, "NOT_FOUND", `Couldn't resolve to ${what}.`)],
});

/** The permissions an app may never hold, and those the grantor lacks (ADR-0017). */
function checkPermissions(requested: readonly Permission[], grantor: Grantor): AppError[] {
  if (requested.includes("MANAGE_APPS")) {
    return [
      error(
        "permissions",
        "INVALID_PERMISSION",
        "An app can't be given the permission to manage apps.",
        ["MANAGE_APPS"],
      ),
    ];
  }
  const missing = schema.PERMISSIONS.filter(
    (code) => requested.includes(code) && !grantor.permissions.includes(code),
  );
  if (missing.length > 0) {
    return [
      error(
        "permissions",
        "OUT_OF_SCOPE_PERMISSION",
        "You can't add permission that you don't have.",
        missing,
      ),
    ];
  }
  return [];
}

function checkInput(input: AppInput, grantor: Grantor, nameRequired: boolean): AppError[] {
  const errors: AppError[] = [];
  if (input.name != null && input.name.trim() === "") {
    errors.push(error("name", "REQUIRED", "This field cannot be blank."));
  } else if (nameRequired && input.name == null) {
    errors.push(error("name", "REQUIRED", "This field is required."));
  }
  if (input.permissions != null) errors.push(...checkPermissions(input.permissions, grantor));
  return errors;
}

async function setPermissions(db: Executor, appId: string, codes: readonly Permission[]) {
  await db.delete(schema.appPermission).where(eq(schema.appPermission.appId, appId));
  const unique = [...new Set(codes)];
  if (unique.length > 0) {
    await db.insert(schema.appPermission).values(unique.map((code) => ({ appId, code })));
  }
}

async function insertToken(db: Executor, appId: string, name: string) {
  const { token, tokenHash, tokenLast4 } = generateAppToken();
  const [appToken] = await db
    .insert(schema.appToken)
    .values({ appId, name, tokenHash, tokenLast4 })
    .returning();
  if (!appToken) throw new Error("Inserting an app token returned no row");
  return { appToken, authToken: token };
}

export async function createApp(
  db: Executor,
  input: AppInput,
  grantor: Grantor,
): Promise<AppCreateResult> {
  const errors = checkInput(input, grantor, true);
  if (errors.length > 0) return { ok: false, errors };
  return db.transaction(async (tx) => {
    const [app] = await tx
      .insert(schema.app)
      .values({ name: (input.name as string).trim() })
      .returning();
    if (!app) throw new Error("Inserting an app returned no row");
    await setPermissions(tx, app.id, input.permissions ?? []);
    const { authToken } = await insertToken(tx, app.id, "Default");
    return { ok: true as const, app, authToken };
  });
}

export async function updateApp(
  db: Executor,
  id: string,
  input: AppInput,
  grantor: Grantor,
): Promise<AppResult> {
  const existing = await getApp(db, id);
  if (!existing) return notFound("id", "an app");
  const errors = checkInput(input, grantor, false);
  if (errors.length > 0) return { ok: false, errors };
  return db.transaction(async (tx) => {
    let app = existing;
    if (input.name != null) {
      const [updated] = await tx
        .update(schema.app)
        .set({ name: input.name.trim() })
        .where(eq(schema.app.id, id))
        .returning();
      if (updated) app = updated;
    }
    if (input.permissions != null) await setPermissions(tx, id, input.permissions);
    return { ok: true as const, app };
  });
}

export async function deleteApp(db: Executor, id: string): Promise<AppResult> {
  const [app] = await db.delete(schema.app).where(eq(schema.app.id, id)).returning();
  return app ? { ok: true, app } : notFound("id", "an app");
}

export async function setAppActive(
  db: Executor,
  id: string,
  isActive: boolean,
): Promise<AppResult> {
  const [app] = await db
    .update(schema.app)
    .set({ isActive })
    .where(eq(schema.app.id, id))
    .returning();
  return app ? { ok: true, app } : notFound("id", "an app");
}

export async function createAppToken(
  db: Executor,
  appId: string,
  name: string,
): Promise<AppTokenCreateResult> {
  const app = await getApp(db, appId);
  if (!app) return notFound("app", "an app");
  const created = await insertToken(db, appId, name);
  return { ok: true, ...created };
}

export async function deleteAppToken(db: Executor, id: string): Promise<AppTokenResult> {
  const [appToken] = await db.delete(schema.appToken).where(eq(schema.appToken.id, id)).returning();
  return appToken ? { ok: true, appToken } : notFound("id", "an app token");
}

export async function getApp(db: Executor, id: string): Promise<AppRow | null> {
  const [app] = await db.select().from(schema.app).where(eq(schema.app.id, id));
  return app ?? null;
}

export async function getAppToken(db: Executor, id: string): Promise<AppTokenRow | null> {
  const [row] = await db.select().from(schema.appToken).where(eq(schema.appToken.id, id));
  return row ?? null;
}

/** All apps, by name then id. A shop has a handful, so the GraphQL layer pages them in memory. */
export async function listApps(db: Executor): Promise<AppRow[]> {
  return db.select().from(schema.app).orderBy(asc(schema.app.name), asc(schema.app.id));
}

export async function listAppTokens(db: Executor, appId: string): Promise<AppTokenRow[]> {
  return db
    .select()
    .from(schema.appToken)
    .where(eq(schema.appToken.appId, appId))
    .orderBy(asc(schema.appToken.createdAt), asc(schema.appToken.id));
}
