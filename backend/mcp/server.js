
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

const server = new McpServer({
    name: "automate-ai-mcp-server",
    version: "1.0.0",
});

// Register an example MCP tool
server.tool(
    "add",
    "Add two numbers",
    {
        a: z.number().describe("First number"),
        b: z.number().describe("Second number"),
    },
    async ({ a, b }) => {
        return {
            content: [
                {
                    type: "text",
                    text: `The sum is ${a + b}`,
                },
            ],
        };
    }
);

// Start MCP server
const main = async () => {
    const transport = new StdioServerTransport();

    await server.connect(transport);

    console.error("MCP server connected successfully");
};

main().catch((error) => {
    console.error("MCP server error:", error);
    process.exit(1);
});
