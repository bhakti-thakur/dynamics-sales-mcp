import { createServer } from "node:http";
import { McpServer, createMcpHandler } from "@modelcontextprotocol/server";
import { toNodeHandler } from "@modelcontextprotocol/node";
import * as z from "zod/v4";

const handler = createMcpHandler(() => {
  const server = new McpServer({
    name: "dynamics-sales-mcp",
    version: "1.0.0",
  });

  server.registerTool(
    "ping",
    {
        description: "Check whether the Sales MCP server is responding.",
        inputSchema: z.object({}),
    },
    async () => ({
        content: [
        { type: "text" as const, text: "Sales MCP server is running." },
        ],
    })
    );

    server.registerTool(
        "search_products",
        {
            description:
            "Search the product catalogue by product name, product code, or keyword.",
            inputSchema: z.object({
            query: z.string().min(1).describe("Product name or search keyword"),
            }),
        },
        async ({ query }) => {
            const products = [
            {
                id: "8c938a1f-b0ed-f111-84e9-0022480d5a5d",
                code: "Apex01",
                name: "Managed 24-Port PoE+ Switch",
            },
            {
                id: "23c4d451-b0ed-f111-84e9-0022480d5a5d",
                code: "Apex02",
                name: "Wi-Fi 6 Access Point",
            },
            {
                id: "dbb37a77-b0ed-f111-84e9-0022480d5a5d",
                code: "Apex03",
                name: "Enterprise Firewall",
            },
            ];

            const results = products.filter(
            (product) =>
                product.name.toLowerCase().includes(query.toLowerCase()) ||
                product.code.toLowerCase().includes(query.toLowerCase())
            );

            return {
            content: [
                {
                type: "text" as const,
                text: JSON.stringify(results, null, 2),
                },
            ],
            };
        }
    );

    server.registerTool(
        "get_product_price",
        {
            description:
            "Retrieve a product's price for a specified price list.",
            inputSchema: z.object({
            productId: z.string().describe("Dataverse product GUID"),
            priceListId: z.string().describe("Dataverse price list GUID"),
            }),
        },
        async ({ productId, priceListId }) => {
            const prices = [
            {
                productId: "8c938a1f-b0ed-f111-84e9-0022480d5a5d",
                priceListId: "8722289b-fa76-f111-ab0f-7ced8dab60e1",
                productName: "Managed 24-Port PoE+ Switch",
                price: 500,
                currency: "AED",
            },
            {
                productId: "23c4d451-b0ed-f111-84e9-0022480d5a5d",
                priceListId: "8722289b-fa76-f111-ab0f-7ced8dab60e1",
                productName: "Wi-Fi 6 Access Point",
                price: 100,
                currency: "AED",
            },
            {
                productId: "dbb37a77-b0ed-f111-84e9-0022480d5a5d",
                priceListId: "8722289b-fa76-f111-ab0f-7ced8dab60e1",
                productName: "Enterprise Firewall",
                price: 250,
                currency: "AED",
            },
            ];

            const result = prices.find(
            (item) =>
                item.productId === productId &&
                item.priceListId === priceListId
            );

            return {
            content: [
                {
                type: "text" as const,
                text: result
                    ? JSON.stringify(result, null, 2)
                    : "No matching price found for this product and price list.",
                },
            ],
            };
        }
    );

  return server;
});

const nodeHandler = toNodeHandler(handler);

const httpServer = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  if (req.url?.startsWith("/mcp")) {
    void nodeHandler(req, res);
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

const port = Number(process.env.PORT) || 3000;

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`Sales MCP server listening on port ${port}`);
});