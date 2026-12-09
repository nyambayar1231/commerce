import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createQuery } from "./client.ts";
import { createAssistantServer } from "./server.ts";

// Entry point, started by OpenClaw as `node src/index.ts` (stdio). Configuration comes from the
// environment OpenClaw passes (docs/assistant.md):
//   ASSISTANT_API_URL    the API's GraphQL URL (https, or http on localhost)
//   ASSISTANT_APP_TOKEN  an app token from the dashboard's Extensions page (ADR-0017)
// stdout carries the MCP protocol, so diagnostics go to stderr only, and never the token.

function config(): { apiUrl: string; token: string } {
  const apiUrl = process.env.ASSISTANT_API_URL?.trim() ?? "";
  const token = process.env.ASSISTANT_APP_TOKEN?.trim() ?? "";
  let url: URL;
  try {
    url = new URL(apiUrl);
  } catch {
    throw new Error("ASSISTANT_API_URL must be the API's GraphQL URL.");
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error("ASSISTANT_API_URL must use https (http only for localhost).");
  }
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    throw new Error("ASSISTANT_APP_TOKEN is missing or not an app token.");
  }
  return { apiUrl: url.toString(), token };
}

try {
  const { apiUrl, token } = config();
  const server = createAssistantServer({
    query: createQuery({ apiUrl, token }),
    now: () => new Date(),
  });
  await server.connect(new StdioServerTransport());
} catch (error) {
  console.error(`[assistant-mcp] ${error instanceof Error ? error.message : "failed to start"}`);
  process.exit(1);
}
