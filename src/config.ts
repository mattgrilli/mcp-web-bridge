import dotenv from "dotenv";

dotenv.config();

export interface Config {
  port: number;
  apiKey: string;
  mcp: {
    command: string;
    args: string[];
  };
}

function getEnvOrThrow(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function parseArgs(argsJson: string): string[] {
  try {
    const parsed = JSON.parse(argsJson);
    if (!Array.isArray(parsed)) {
      throw new Error("MCP_ARGS must be a JSON array");
    }
    return parsed;
  } catch (e) {
    throw new Error(`Failed to parse MCP_ARGS: ${e}`);
  }
}

export const config: Config = {
  port: parseInt(process.env.PORT || "3000", 10),
  apiKey: getEnvOrThrow("API_KEY"),
  mcp: {
    command: getEnvOrThrow("MCP_COMMAND"),
    args: parseArgs(getEnvOrThrow("MCP_ARGS")),
  },
};
