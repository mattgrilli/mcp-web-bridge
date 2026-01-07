import { Router, Request, Response } from "express";
import { mcpClient } from "../mcp/client.js";

export const healthRouter = Router();

healthRouter.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    mcp: {
      connected: mcpClient.isConnected,
    },
    timestamp: new Date().toISOString(),
  });
});
