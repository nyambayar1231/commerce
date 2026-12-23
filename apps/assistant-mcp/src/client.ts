import type { TypedDocumentString } from "./gql/graphql.ts";

// The assistant's GraphQL client (ADR-0017 §5): POSTs one of the fixed query documents with the
// app token as `Authorization: Bearer`. The token never appears in an error message or a log.

export type Query = <T, V>(document: TypedDocumentString<T, V>, variables: V) => Promise<T>;

export type ClientOptions = {
  /** The API's GraphQL endpoint, e.g. https://admin.dino-craft.lol/graphql. */
  apiUrl: string;
  /** An app token (ADR-0017); query-only on the server side. */
  token: string;
  timeoutMs?: number;
  fetch?: typeof fetch;
};

type GraphQLBody = { data?: unknown; errors?: { message?: unknown }[] };

export class ApiError extends Error {}

export function createQuery(options: ClientOptions): Query {
  const doFetch = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? 15_000;
  return async function run<T, V>(document: TypedDocumentString<T, V>, variables: V): Promise<T> {
    let response: Response;
    try {
      response = await doFetch(options.apiUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          // The API's CSRF prevention (ARCHITECTURE §7) wants this header on every request.
          "x-graphql-yoga-csrf": "1",
          authorization: `Bearer ${options.token}`,
        },
        body: JSON.stringify({ query: document.toString(), variables }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      const timedOut = error instanceof Error && error.name === "TimeoutError";
      throw new ApiError(
        timedOut ? "The shop API did not answer in time." : "The shop API is unreachable.",
      );
    }
    let body: GraphQLBody | null = null;
    try {
      body = (await response.json()) as GraphQLBody;
    } catch {
      // Handled below.
    }
    const messages = (body?.errors ?? [])
      .map((error) => (typeof error.message === "string" ? error.message : ""))
      .filter(Boolean);
    if (messages.length > 0) throw new ApiError(`The shop API refused: ${messages.join("; ")}`);
    if (!response.ok || body?.data == null) {
      throw new ApiError(`The shop API answered HTTP ${response.status}.`);
    }
    return body.data as T;
  };
}
