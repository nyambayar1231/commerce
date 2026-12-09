import { closeDb, getDb, schema } from "@commerce/db";
import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createStaff, createTestClient, expectPermissionDenied } from "../../../test/graphql.ts";
import { toGlobalId } from "../../graphql/globalId.ts";
import { hashAppToken } from "./index.ts";

// Apps and their query-only tokens (ADR-0017) through the real app and the real test database.
const db = getDb();
const client = createTestClient(db);

beforeEach(async () => {
  await db.$client.unsafe('TRUNCATE "user", permission_group, app, page CASCADE');
});

afterAll(async () => {
  await closeDb();
});

const CREATE = `mutation($input: AppInput!) {
  appCreate(input: $input) {
    authToken
    app { id name isActive permissions { code } tokens { id name authToken } }
    errors { field code message permissions }
  }
}`;
const ORDERS = "{ orders(first: 1) { totalCount } }";
const CUSTOMERS = "{ customers(first: 1) { totalCount } }";

type CreateData = {
  appCreate: {
    authToken: string | null;
    app: { id: string; name: string; permissions: { code: string }[]; tokens: unknown[] } | null;
    errors: { field: string; code: string; permissions: string[] | null }[];
  };
};

async function createAppWith(permissions: string[]) {
  const admin = await createStaff(db, ["MANAGE_APPS", "MANAGE_ORDERS", "MANAGE_PAGES"]);
  const { body } = await client.gql(
    CREATE,
    { input: { name: "Assistant", permissions } },
    admin.token,
  );
  const created = (body.data as CreateData).appCreate;
  if (!created.app || !created.authToken) throw new Error(JSON.stringify(body));
  return { admin, appId: created.app.id, authToken: created.authToken };
}

describe("appCreate", () => {
  it("returns the token once and stores only its hash and last 4", async () => {
    const admin = await createStaff(db, ["MANAGE_APPS", "MANAGE_ORDERS"]);
    const { body } = await client.gql(
      CREATE,
      { input: { name: " Assistant ", permissions: ["MANAGE_ORDERS"] } },
      admin.token,
    );
    expect(body.errors).toBeUndefined();
    const { appCreate } = body.data as CreateData;
    expect(appCreate.errors).toEqual([]);
    expect(appCreate.app).toMatchObject({
      name: "Assistant",
      permissions: [{ code: "MANAGE_ORDERS" }],
    });
    const token = appCreate.authToken as string;

    const rows = await db.select().from(schema.appToken);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ tokenHash: hashAppToken(token), tokenLast4: token.slice(-4) });
    expect(JSON.stringify(rows)).not.toContain(token);
    // `tokens` shows only the last 4 characters.
    expect(appCreate.app?.tokens).toEqual([
      { id: expect.any(String), name: "Default", authToken: token.slice(-4) },
    ]);
  });

  it("refuses MANAGE_APPS for an app", async () => {
    const admin = await createStaff(db, ["MANAGE_APPS"], { superuser: true });
    const { body } = await client.gql(
      CREATE,
      { input: { name: "x", permissions: ["MANAGE_APPS"] } },
      admin.token,
    );
    expect((body.data as CreateData).appCreate.errors).toEqual([
      expect.objectContaining({ field: "permissions", code: "INVALID_PERMISSION" }),
    ]);
    expect(await db.select().from(schema.app)).toHaveLength(0);
  });

  it("refuses permissions the staff user lacks, naming them", async () => {
    const admin = await createStaff(db, ["MANAGE_APPS"]);
    const { body } = await client.gql(
      CREATE,
      { input: { name: "x", permissions: ["MANAGE_PRODUCTS", "MANAGE_ORDERS"] } },
      admin.token,
    );
    expect((body.data as CreateData).appCreate.errors).toEqual([
      expect.objectContaining({
        code: "OUT_OF_SCOPE_PERMISSION",
        permissions: ["MANAGE_PRODUCTS", "MANAGE_ORDERS"],
      }),
    ]);
  });

  it("lets a superuser grant any permission and refuses an empty name", async () => {
    const admin = await createStaff(db, [], { superuser: true });
    const ok = await client.gql(
      CREATE,
      { input: { name: "x", permissions: ["MANAGE_PRODUCTS"] } },
      admin.token,
    );
    expect((ok.body.data as CreateData).appCreate.errors).toEqual([]);
    const blank = await client.gql(CREATE, { input: { name: "  " } }, admin.token);
    expect((blank.body.data as CreateData).appCreate.errors).toEqual([
      expect.objectContaining({ field: "name", code: "REQUIRED" }),
    ]);
  });

  it("needs MANAGE_APPS", async () => {
    const other = await createStaff(db, ["MANAGE_ORDERS"]);
    const input = { name: "x" };
    expectPermissionDenied(await client.gql(CREATE, { input }), ["MANAGE_APPS"]);
    expectPermissionDenied(await client.gql(CREATE, { input }, other.token), ["MANAGE_APPS"]);
  });
});

describe("an app token", () => {
  it("queries what its permissions allow and nothing else; `me` is null", async () => {
    const { authToken } = await createAppWith(["MANAGE_ORDERS"]);

    const orders = await client.gql(ORDERS, {}, authToken);
    expect(orders.body.errors).toBeUndefined();
    expect(orders.body.data).toEqual({ orders: { totalCount: 0 } });

    const pagesOnly = await createAppWith(["MANAGE_PAGES"]);
    expectPermissionDenied(await client.gql(CUSTOMERS, {}, pagesOnly.authToken), [
      "MANAGE_ORDERS",
      "MANAGE_USERS",
    ]);
    expect((await client.gql("{ me { id } }", {}, authToken)).body.data).toEqual({ me: null });
    // Not even the app management queries: an app is never an app manager.
    expectPermissionDenied(await client.gql("{ apps(first: 1) { totalCount } }", {}, authToken), [
      "MANAGE_APPS",
    ]);
  });

  it("is refused for any mutation, without side effects", async () => {
    const { authToken } = await createAppWith(["MANAGE_ORDERS", "MANAGE_PAGES"]);
    const { body } = await client.gql(
      `mutation { pageCreate(input: { title: "Hello" }) { page { id } errors { code } } }`,
      {},
      authToken,
    );
    expect(body.data).toBeUndefined();
    expect(body.errors).toEqual([
      expect.objectContaining({
        message: "App tokens may only run queries.",
        extensions: { exception: { code: "PermissionDenied" } },
      }),
    ]);
    expect(await db.select().from(schema.page)).toHaveLength(0);
  });

  it("authenticates nothing from a cookie", async () => {
    const { authToken } = await createAppWith(["MANAGE_ORDERS"]);
    const response = await client.fetch("/graphql", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: `session=${authToken}` },
      body: JSON.stringify({ query: ORDERS }),
    });
    const body = (await response.json()) as { errors?: { message: string }[] };
    expect(body.errors?.[0]?.message).toContain("MANAGE_ORDERS");
  });

  it("stops working when its token is deleted, and the app when deactivated or deleted", async () => {
    const { admin, appId, authToken } = await createAppWith(["MANAGE_ORDERS"]);
    const works = async (token: string) =>
      (await client.gql(ORDERS, {}, token)).body.errors === undefined;
    const run = (query: string, vars: object) => client.gql(query, vars, admin.token);

    // Token delete.
    const [row] = await db.select().from(schema.appToken);
    expect(await works(authToken)).toBe(true);
    await run(`mutation($id: ID!) { appTokenDelete(id: $id) { errors { code } } }`, {
      id: toGlobalId("AppToken", row?.id as string),
    });
    expect(await works(authToken)).toBe(false);

    // A new token, then deactivate / activate.
    const created = await run(
      `mutation($input: AppTokenInput!) { appTokenCreate(input: $input) { authToken errors { code } } }`,
      { input: { app: appId, name: "second" } },
    );
    const second = (created.body.data as { appTokenCreate: { authToken: string } }).appTokenCreate
      .authToken;
    expect(await works(second)).toBe(true);
    await run(`mutation($id: ID!) { appDeactivate(id: $id) { app { isActive } } }`, { id: appId });
    expect(await works(second)).toBe(false);
    await run(`mutation($id: ID!) { appActivate(id: $id) { app { isActive } } }`, { id: appId });
    expect(await works(second)).toBe(true);

    // App delete takes its tokens along.
    await run(`mutation($id: ID!) { appDelete(id: $id) { errors { code } } }`, { id: appId });
    expect(await works(second)).toBe(false);
    expect(await db.select().from(schema.appToken)).toHaveLength(0);
  });
});

describe("apps, app and appUpdate", () => {
  it("lists apps by name with pagination, reads one, and updates it", async () => {
    const admin = await createStaff(db, ["MANAGE_APPS", "MANAGE_ORDERS", "MANAGE_PAGES"]);
    for (const name of ["B app", "A app", "C app"]) {
      await client.gql(CREATE, { input: { name } }, admin.token);
    }
    const first = await client.gql(
      "{ apps(first: 2) { totalCount pageInfo { hasNextPage endCursor } edges { node { name } } } }",
      {},
      admin.token,
    );
    const apps = (
      first.body.data as {
        apps: {
          pageInfo: { hasNextPage: boolean; endCursor: string };
          edges: { node: { name: string } }[];
        };
      }
    ).apps;
    expect(apps.edges.map((e) => e.node.name)).toEqual(["A app", "B app"]);
    expect(apps.pageInfo.hasNextPage).toBe(true);
    const next = await client.gql(
      "query($after: String) { apps(first: 2, after: $after) { edges { node { id name } } } }",
      { after: apps.pageInfo.endCursor },
      admin.token,
    );
    const [last] = (next.body.data as { apps: { edges: { node: { id: string; name: string } }[] } })
      .apps.edges;
    expect(last?.node.name).toBe("C app");

    const update = await client.gql(
      `mutation($id: ID!, $input: AppInput!) { appUpdate(id: $id, input: $input) { app { name permissions { code } } errors { code } } }`,
      { id: last?.node.id, input: { name: "C renamed", permissions: ["MANAGE_PAGES"] } },
      admin.token,
    );
    expect(update.body.data).toEqual({
      appUpdate: {
        app: { name: "C renamed", permissions: [{ code: "MANAGE_PAGES" }] },
        errors: [],
      },
    });
    const one = await client.gql(
      "query($id: ID!) { app(id: $id) { name } }",
      { id: last?.node.id },
      admin.token,
    );
    expect(one.body.data).toEqual({ app: { name: "C renamed" } });
  });

  it("reports an unknown app as NOT_FOUND", async () => {
    const admin = await createStaff(db, ["MANAGE_APPS"]);
    const { body } = await client.gql(
      `mutation($id: ID!) { appDeactivate(id: $id) { app { id } errors { code field } } }`,
      { id: toGlobalId("App", crypto.randomUUID()) },
      admin.token,
    );
    expect(body.data).toEqual({
      appDeactivate: { app: null, errors: [{ code: "NOT_FOUND", field: "id" }] },
    });
    expect(await db.select().from(schema.app).where(eq(schema.app.isActive, true))).toHaveLength(0);
  });
});
