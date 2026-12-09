import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ApiError } from "./client.ts";
import { type Deps, TOOLS } from "./tools.ts";

// The MCP server OpenClaw starts over stdio (ARCHITECTURE §14). It registers the six read-only
// tools and nothing else: no resources, no prompts.

export function createAssistantServer(deps: Deps): McpServer {
  const server = new McpServer({ name: "shop", version: "1.0.0" });
  for (const tool of TOOLS) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: tool.input,
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      // biome-ignore lint/suspicious/noExplicitAny: each tool's args are validated by its own schema.
      async (args: any) => {
        try {
          const result = await tool.run(args, deps);
          return { content: [{ type: "text" as const, text: JSON.stringify(result) }] };
        } catch (error) {
          // Expected failures (bad dates, the API down or refusing) go back to the model as text;
          // anything else is a bug and is reported without internals.
          const message =
            error instanceof ApiError || error instanceof RangeError
              ? error.message
              : "The tool failed unexpectedly.";
          if (!(error instanceof ApiError || error instanceof RangeError)) {
            console.error(`[assistant-mcp] ${tool.name} failed:`, error);
          }
          return { isError: true, content: [{ type: "text" as const, text: message }] };
        }
      },
    );
  }
  return server;
}
