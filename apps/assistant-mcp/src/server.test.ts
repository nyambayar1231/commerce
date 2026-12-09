import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import { ApiError, type Query } from "./client.ts";
import { createAssistantServer } from "./server.ts";

async function connect(query: Query) {
  const server = createAssistantServer({ query, now: () => new Date("2026-12-09T03:00:00Z") });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "test", version: "1.0.0" });
  await Promise.all([server.connect(serverSide), client.connect(clientSide)]);
  return client;
}

const text = (result: unknown) =>
  (result as { content: { type: string; text: string }[] }).content[0]?.text ?? "";

describe("assistant MCP server", () => {
  it("offers exactly the six read-only tools", async () => {
    const client = await connect((async () => ({})) as unknown as Query);
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      "customer_orders",
      "get_order",
      "low_stock",
      "orders_needing_action",
      "sales_summary",
      "search_products",
    ]);
    for (const tool of tools) expect(tool.annotations?.readOnlyHint).toBe(true);
  });

  it("answers a call with the tool's JSON", async () => {
    const client = await connect((async () => ({ orders: { edges: [] } })) as unknown as Query);
    const result = await client.callTool({ name: "get_order", arguments: { number: "1042" } });
    expect(JSON.parse(text(result))).toEqual({ found: false, number: "1042" });
  });

  it("rejects arguments outside the tool's schema", async () => {
    const client = await connect((async () => ({})) as unknown as Query);
    const result = await client.callTool({ name: "get_order", arguments: { number: "DROP" } });
    expect(result.isError).toBe(true);
  });

  it("returns API failures as text and hides unexpected errors", async () => {
    const refusing = await connect((async () => {
      throw new ApiError("The shop API is unreachable.");
    }) as unknown as Query);
    const refused = await refusing.callTool({ name: "orders_needing_action", arguments: {} });
    expect(refused.isError).toBe(true);
    expect(text(refused)).toBe("The shop API is unreachable.");

    const broken = await connect((async () => {
      throw new TypeError("secret internals");
    }) as unknown as Query);
    const failed = await broken.callTool({ name: "orders_needing_action", arguments: {} });
    expect(text(failed)).toBe("The tool failed unexpectedly.");
  });

  it("has no mutation or subscription anywhere in its GraphQL documents", () => {
    const documents = readFileSync(new URL("./graphql/queries.graphql", import.meta.url), "utf8");
    expect(documents).not.toMatch(/\b(mutation|subscription)\b/);
  });
});
