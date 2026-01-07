import { Router, Request, Response } from "express";
import { mcpClient } from "../mcp/client.js";

export const apiRouter = Router();

// List all available tools
apiRouter.get("/tools", async (_req: Request, res: Response) => {
  try {
    const tools = await mcpClient.listTools();
    res.json({ tools });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

// Call a specific tool
apiRouter.post("/tools/:name", async (req: Request, res: Response) => {
  try {
    const { name } = req.params;
    const args = req.body || {};
    const result = await mcpClient.callTool(name, args);
    res.json({ result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

// List all available resources
apiRouter.get("/resources", async (_req: Request, res: Response) => {
  try {
    const resources = await mcpClient.listResources();
    res.json({ resources });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

// Read a specific resource (URI passed as path after /resources/)
apiRouter.get("/resources/*", async (req: Request, res: Response) => {
  try {
    // Get the URI from the wildcard path
    const uri = req.params[0];
    if (!uri) {
      res.status(400).json({ error: "Resource URI required" });
      return;
    }
    const result = await mcpClient.readResource(uri);
    res.json({ result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

// List all available prompts
apiRouter.get("/prompts", async (_req: Request, res: Response) => {
  try {
    const prompts = await mcpClient.listPrompts();
    res.json({ prompts });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

// Get a specific prompt
apiRouter.post("/prompts/:name", async (req: Request, res: Response) => {
  try {
    const { name } = req.params;
    const args = req.body || {};
    const result = await mcpClient.getPrompt(name, args);
    res.json({ result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});
