import { createHash, randomBytes } from "node:crypto";
import { type Executor, schema } from "@commerce/db";
import { and, eq } from "drizzle-orm";

// App tokens (ADR-0017), the same shape as login session tokens (identity/sessions.ts): 32 random
// bytes as base64url, only the SHA-256 hash stored. Unlike a session, a token has no expiry: it
// ends when it is deleted, when its app is deactivated or deleted (Saleor's AppToken).

// 32 random bytes as base64url = 43 characters.
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export type AppRequestor = { id: string; name: string };

export function hashAppToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** A new token and the two values the table keeps of it. The plain token is for the caller only. */
export function generateAppToken(): { token: string; tokenHash: string; tokenLast4: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashAppToken(token), tokenLast4: token.slice(-4) };
}

/** The active app that `token` belongs to, or null (unknown, malformed, or inactive app). */
export async function getAppByToken(db: Executor, token: string): Promise<AppRequestor | null> {
  if (!TOKEN_PATTERN.test(token)) return null;
  const [row] = await db
    .select({ id: schema.app.id, name: schema.app.name })
    .from(schema.appToken)
    .innerJoin(schema.app, eq(schema.app.id, schema.appToken.appId))
    .where(and(eq(schema.appToken.tokenHash, hashAppToken(token)), eq(schema.app.isActive, true)));
  return row ?? null;
}

/** The app's permissions in `PERMISSIONS` order. */
export async function getAppPermissions(db: Executor, appId: string): Promise<schema.Permission[]> {
  const rows = await db
    .select({ code: schema.appPermission.code })
    .from(schema.appPermission)
    .where(eq(schema.appPermission.appId, appId));
  const granted = new Set(rows.map((row) => row.code));
  return schema.PERMISSIONS.filter((code) => granted.has(code));
}
