import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const API_KEY = process.env.BRAVE_API_KEY;

if (!API_KEY) {
  console.error("Error: BRAVE_API_KEY environment variable is required.");
  process.exit(1);
}

const server = new Server(
  {
    name: "brave-search-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define the available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "brave_web_search",
        description:
          "Search the web using Brave Search API. Supports region-specific and localized search via country and language parameters. Returns titles, URLs, and snippets for fast research.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search query string.",
            },
            count: {
              type: "number",
              description: "Number of results to return (1-10). Default: 5.",
              minimum: 1,
              maximum: 10,
            },
            country: {
              type: "string",
              description:
                "2-letter country code for region-specific results (e.g., 'DE', 'US', 'ALL').",
            },
            search_lang: {
              type: "string",
              description: "ISO language code for search results (e.g., 'de', 'en', 'fr').",
            },
            ui_lang: {
              type: "string",
              description: "ISO language code for UI elements.",
            },
            freshness: {
              type: "string",
              description:
                "Filter results by discovery time. Supported shortcuts (e.g., 'pd' - past day, 'pw' - past week, 'pm' - past month, 'py' - past year) and ranges (YYYY-MM-DDtoYYYY-MM-DD).",
            },
          },
          required: ["query"],
        },
      },
    ],
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "brave_web_search") {
    const { query, count, country, search_lang, ui_lang, freshness } =
      request.params.arguments as any;

    try {
      const response = await axios.get(
        "https://api.search.brave.com/res/v1/web/search",
        {
          params: {
            q: query,
            count: count || 5, // Default to 5 results
            country,
            search_lang,
            ui_lang,
            freshness,
          },
          headers: {
            Accept: "application/json",
            "X-Subscription-Token": API_KEY,
          },
        }
      );

      const results = response.data.web?.results || [];
      const formattedResults = results.map((entry: any) => ({
        title: entry.title || "",
        url: entry.url || "",
        description: entry.description || "",
        published: entry.age || undefined,
        siteName: entry.meta_url?.hostname || undefined,
      }));

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(formattedResults, null, 2),
          },
        ],
      };
    } catch (error: any) {
      console.error("Brave API error:", error.response?.data || error.message);
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Error performing search: ${
              error.response?.data?.message || error.message
            }`,
          },
        ],
      };
    }
  }

  throw new Error(`Unknown tool: ${request.params.name}`);
});

// Start the server
async function start() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Brave Search MCP server running on stdio");
}

start().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
