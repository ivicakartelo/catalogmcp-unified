import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import mysql from "mysql2/promise";
import { z } from "zod";

const server = new McpServer({
  name: "catalogmcp",
  version: "1.0.0",
});

const traceId = process.env.TRACE_ID || "NO-TRACE-ID";

console.error(`[${traceId}] MCP SERVER: Started`);

const db = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "crud",
});

server.registerTool(
  "search_products",
  {
    description: "Search products in the e-shop by title",
    inputSchema: {
      query: z.string().describe("Text to search for in the product title"),
    },
  },
  async ({ query }) => {
    console.error(
  `[${traceId}] MCP: search_products called`,
  { query }
);
    const [rows] = await db.query(
      "SELECT id, title, price FROM products WHERE title LIKE ?",
      [`%${query}%`]
    );

    console.error(
  `[${traceId}] MYSQL: Products found`,
  rows
);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(rows),
        },
      ],
    };
  }
);

const transport = new StdioServerTransport();

await server.connect(transport);