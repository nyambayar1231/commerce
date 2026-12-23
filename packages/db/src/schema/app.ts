import { sql } from "drizzle-orm";
import { boolean, check, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { permission } from "./identity.ts";

// Saleor's local `app.App`, `app.AppToken` (saleor/app/models.py), owned by the API's `app`
// module (ADR-0017). An app is a program with permissions and long-lived Bearer tokens; the
// table keeps only the SHA-256 of each token and its last four characters.

export const app = pgTable(
  "app",
  {
    id: uuid("id").primaryKey().default(sql`uuidv7()`),
    name: text("name").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("app_name_not_empty", sql`btrim(${table.name}) <> ''`)],
);

export const appPermission = pgTable(
  "app_permission",
  {
    appId: uuid("app_id")
      .notNull()
      .references(() => app.id, { onDelete: "cascade" }),
    code: permission("code").notNull(),
  },
  (table) => [primaryKey({ columns: [table.appId, table.code] })],
);

export const appToken = pgTable("app_token", {
  id: uuid("id").primaryKey().default(sql`uuidv7()`),
  appId: uuid("app_id")
    .notNull()
    .references(() => app.id, { onDelete: "cascade" }),
  name: text("name").notNull().default(""),
  // SHA-256 hex of the token; the token itself is shown once and never stored.
  tokenHash: text("token_hash").notNull().unique(),
  tokenLast4: text("token_last_4").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
