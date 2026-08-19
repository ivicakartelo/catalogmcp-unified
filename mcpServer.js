import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import mysql from "mysql2/promise";
import { z } from "zod";

const server = new McpServer({
  name: "catalogmcp",
  version: "1.0.0",
});

const db = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "crud",
});

server.tool(
  "search_products",
  "Search products in the e-shop by title",
  {
    query: z.string().describe("Text to search for in the product title"),
  },
  async ({ query }) => {
    const [rows] = await db.query(
      "SELECT id, title, price FROM products WHERE title LIKE ?",
      [`%${query}%`]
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