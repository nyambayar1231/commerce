import { describe, expect, it } from "vitest";
import { ApiError, createQuery } from "./client.ts";
import { AssistantOrdersDocument } from "./gql/graphql.ts";

const TOKEN = "t".repeat(43);

function fakeFetch(status: number, body: unknown) {
  const requests: { url: string; init: RequestInit }[] = [];
  const fetch = (async (url: string, init: RequestInit) => {
    requests.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof globalThis.fetch;
  return { requests, fetch };
}

describe("createQuery", () => {
  it("POSTs the document with the app token and the CSRF header", async () => {
    const { requests, fetch } = fakeFetch(200, { data: { orders: null } });
    const query = createQuery({ apiUrl: "https://api.test/graphql", token: TOKEN, fetch });
    expect(await query(AssistantOrdersDocument, { first: 1 })).toEqual({ orders: null });
    const headers = requests[0]?.init.headers as Record<string, string>;
    expect(headers.authorization).toBe(`Bearer ${TOKEN}`);
    expect(headers["x-graphql-yoga-csrf"]).toBe("1");
    expect(JSON.parse(String(requests[0]?.init.body))).toMatchObject({ variables: { first: 1 } });
  });

  it("turns GraphQL errors and HTTP failures into ApiError without the token", async () => {
    const refused = createQuery({
      apiUrl: "https://api.test/graphql",
      token: TOKEN,
      fetch: fakeFetch(200, { errors: [{ message: "App tokens may only run queries." }] }).fetch,
    });
    await expect(refused(AssistantOrdersDocument, { first: 1 })).rejects.toThrow(
      "The shop API refused: App tokens may only run queries.",
    );
    const down = createQuery({
      apiUrl: "https://api.test/graphql",
      token: TOKEN,
      fetch: fakeFetch(502, null).fetch,
    });
    const error = await down(AssistantOrdersDocument, { first: 1 }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(String((error as Error).message)).not.toContain(TOKEN);
  });
});
