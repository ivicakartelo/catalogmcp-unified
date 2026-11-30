
import "dotenv/config";
import OpenAI from "openai";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function askAI(question, traceId) {
  console.log(`[${traceId}] AI CLIENT: Started`);
  const mcpClient = new Client({
    name: "catalog-ai-client",
    version: "1.0.0",
  });

  const transport = new StdioClientTransport({
  command: "node",
  args: ["./mcpServer.js"],
  env: {
    ...process.env,
    TRACE_ID: traceId,
  },
});

  let basketAction = null;

  try {
    await mcpClient.connect(transport);

    // Get MCP tools
    const { tools } = await mcpClient.listTools();

    // Define the application action
    const addToBasketTool = {
      type: "function",
      name: "add_to_basket",
      description:
        "Request adding a product to the customer's basket. Use this only after searching for the product with search_products and examining the result.",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "integer",
            description: "Product ID",
          },
          title: {
            type: "string",
            description: "Product title",
          },
          price: {
            type: "number",
            description: "Product price",
          },
        },
        required: ["id", "title", "price"],
        additionalProperties: false,
      },
    };

    // Combine MCP tools and application tools
    const openAITools = [
      ...tools.map(tool => ({
        type: "function",
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema,
      })),
      addToBasketTool,
    ];

    let input = [
      {
        role: "system",
        content:
          "When the customer asks to add a product to the basket, first call search_products. Examine its results and identify the requested product. Then call add_to_basket with the matching product details. Never invent product information.",
      },
      {
        role: "user",
        content: question,
      },
    ];

    console.log(`[${traceId}] AI: Sending question and tools to OpenAI`);
    let response = await openai.responses.create({
      model: "gpt-5-mini",
      input,
      tools: openAITools,
      parallel_tool_calls: false,
    });

    console.log(`[${traceId}] AI: Received response from OpenAI`);

    // Process tool calls until the AI produces a final answer
    while (response.output.some(item => item.type === "function_call")) {
      input.push(...response.output);

      for (const item of response.output) {
        if (item.type !== "function_call") continue;

        const args = JSON.parse(item.arguments);
        let result;
        console.log(
  `[${traceId}] AI: Tool requested: ${item.name}`,
  args
);

        if (item.name === "add_to_basket") {
          basketAction = {
            type: "ADD_TO_BASKET",
            product: args,
          };

          result = {
            success: true,
            message: "Basket action prepared for the React application.",
          };
        } else {
          result = await mcpClient.callTool({
            name: item.name,
            arguments: args,
          });
        }

        console.log(
  `[${traceId}] AI: Tool result received: ${item.name}`,
  result
);
        input.push({
          type: "function_call_output",
          call_id: item.call_id,
          output: JSON.stringify(result),
        });
      }
      
      response = await openai.responses.create({
        model: "gpt-5-mini",
        input,
        tools: openAITools,
        parallel_tool_calls: false,
      });
    }

    console.log(`[${traceId}] AI CLIENT: Completed`);
    return {
      answer: response.output_text,
      basketAction,
    };

  } finally {
    await mcpClient.close();
  }
}