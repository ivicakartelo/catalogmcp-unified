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

server.registerTool(
  "search_products",
  {
    description: "Search products in the e-shop by title",
    inputSchema: {
      query: z.string().describe("Text to search for in the product title"),
    },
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

server.registerTool(
  "prepare_add_to_basket",
  {
    description:
      "Find a product requested by the customer and return its details for adding to the shopping basket.",
    inputSchema: {
      product_name: z.string().describe("Product title"),
    },
  },
  async ({ product_name }) => {
    const [rows] = await db.query(
      "SELECT id, title, price FROM products WHERE title LIKE ?",
      [`%${product_name}%`]
    );

    if (rows.length === 0) {
      return {
        content: [{
          type: "text",
          text: "Product not found",
        }],
      };
    }

    if (rows.length > 1) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            message: "Multiple products found",
            products: rows,
          }),
        }],
      };
    }

    return {
      content: [{
        type: "text",
        text: JSON.stringify(rows[0]),
      }],
    };
  }
);


const transport = new StdioServerTransport();

await server.connect(transport);