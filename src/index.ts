import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "./config.js";
import { mcpClient } from "./mcp/client.js";
import { authMiddleware } from "./middleware/auth.js";
import { apiRouter } from "./routes/api.js";
import { healthRouter } from "./routes/health.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check (no auth required)
app.use(healthRouter);

// Auth middleware for all other routes
app.use(authMiddleware);

// API routes
app.use("/api", apiRouter);

// Static files (Web UI)
app.use(express.static(path.join(__dirname, "public")));

// Serve index.html for root
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Graceful shutdown
async function shutdown() {
  console.log("\nShutting down...");
  await mcpClient.disconnect();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Start server
async function start() {
  try {
    console.log("Connecting to MCP server...");
    await mcpClient.connect();

    app.listen(config.port, () => {
      console.log(`MCP Web Bridge running at http://localhost:${config.port}`);
      console.log(`Health check: http://localhost:${config.port}/health`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

start();
