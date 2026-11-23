import "dotenv/config";
import OpenAI from "openai";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function askAI(question) {

  // Connect to MCP server
  const mcpClient = new Client({
    name: "catalog-ai-client",
    version: "1.0.0",
  });

  const transport = new StdioClientTransport({
  command: "node",
  args: ["./mcpServer.js"],
});

  await mcpClient.connect(transport);

  // Get MCP tools
  const { tools } = await mcpClient.listTools();

  const openAITools = tools.map(tool => ({
    type: "function",
    name: tool.name,
    description: tool.description,
    parameters: tool.inputSchema,
  }));

  // Ask AI
  let basketAction = null;
  let input = [
    {
      role: "user",
      content: question,
    },
  ];

  let response = await openai.responses.create({
    model: "gpt-5-mini",
    input,
    tools: openAITools,
  });

  // If AI wants to use an MCP tool
  for (const item of response.output) {

    if (item.type === "function_call") {

      const result = await mcpClient.callTool({
        name: item.name,
        arguments: JSON.parse(item.arguments),
      });

      if (item.name === "prepare_add_to_basket") {
  const product = JSON.parse(result.content[0].text);

  if (product.id) {
    basketAction = {
      type: "ADD_TO_BASKET",
      product,
    };
  }
}

      input.push(...response.output);

      input.push({
        type: "function_call_output",
        call_id: item.call_id,
        output: JSON.stringify(result),
      });

      // Ask AI for final answer
      response = await openai.responses.create({
        model: "gpt-5-mini",
        input,
        tools: openAITools,
      });
    }
  }

  await mcpClient.close();

  return {
  answer: response.output_text,
  basketAction,
};
}