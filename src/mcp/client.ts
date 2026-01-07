import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { config } from "../config.js";

export class MCPClient {
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;
  private _isConnected = false;

  get isConnected(): boolean {
    return this._isConnected;
  }

  async connect(): Promise<void> {
    if (this._isConnected) {
      return;
    }

    this.transport = new StdioClientTransport({
      command: config.mcp.command,
      args: config.mcp.args,
    });

    this.client = new Client(
      {
        name: "mcp-web-bridge",
        version: "1.0.0",
      },
      {
        capabilities: {},
      }
    );

    await this.client.connect(this.transport);
    this._isConnected = true;
    console.log("Connected to MCP server");
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.transport = null;
      this._isConnected = false;
      console.log("Disconnected from MCP server");
    }
  }

  private ensureConnected(): Client {
    if (!this.client || !this._isConnected) {
      throw new Error("MCP client not connected");
    }
    return this.client;
  }

  async listTools() {
    const client = this.ensureConnected();
    const result = await client.listTools();
    return result.tools;
  }

  async callTool(name: string, args: Record<string, unknown> = {}) {
    const client = this.ensureConnected();
    const result = await client.callTool({ name, arguments: args });
    return result;
  }

  async listResources() {
    const client = this.ensureConnected();
    const result = await client.listResources();
    return result.resources;
  }

  async readResource(uri: string) {
    const client = this.ensureConnected();
    const result = await client.readResource({ uri });
    return result;
  }

  async listPrompts() {
    const client = this.ensureConnected();
    const result = await client.listPrompts();
    return result.prompts;
  }

  async getPrompt(name: string, args: Record<string, string> = {}) {
    const client = this.ensureConnected();
    const result = await client.getPrompt({ name, arguments: args });
    return result;
  }
}

export const mcpClient = new MCPClient();
