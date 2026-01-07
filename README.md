# MCP Web Bridge

A web server that connects to a local MCP (Model Context Protocol) server and exposes it via REST API and web UI. Access your MCP tools from anywhere through a reverse proxy.

## Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MCP server settings and API key

# Run in development mode
npm run dev

# Or build and run
npm run build
npm start
```

### Docker Deployment

```bash
# Build and run with docker-compose
API_KEY=your-secret-key docker-compose up -d --build

# Or build manually
docker build -t mcp-web-bridge .
docker run -d \
  -p 3000:3000 \
  -e API_KEY=your-secret-key \
  -e MCP_COMMAND=npx \
  -e 'MCP_ARGS=["-y", "@modelcontextprotocol/server-filesystem", "/data"]' \
  -v ./data:/data \
  mcp-web-bridge
```

## Configuration

Environment variables (set in `.env` or pass to Docker):

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `API_KEY` | Bearer token for authentication | `your-secret-key` |
| `MCP_COMMAND` | Command to spawn MCP server | `npx` |
| `MCP_ARGS` | JSON array of arguments | `["-y", "@modelcontextprotocol/server-filesystem", "."]` |

### Example MCP Server Configurations

**Filesystem server:**
```
MCP_COMMAND=npx
MCP_ARGS=["-y", "@modelcontextprotocol/server-filesystem", "/path/to/dir"]
```

**SQLite server:**
```
MCP_COMMAND=npx
MCP_ARGS=["-y", "@modelcontextprotocol/server-sqlite", "--db-path", "/path/to/db.sqlite"]
```

**Custom MCP server:**
```
MCP_COMMAND=node
MCP_ARGS=["./my-mcp-server.js"]
```

## API Endpoints

All endpoints except `/health` require `Authorization: Bearer <API_KEY>` header.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check (no auth required) |
| GET | `/api/tools` | List available MCP tools |
| POST | `/api/tools/:name` | Call a tool with JSON body as arguments |
| GET | `/api/resources` | List available resources |
| GET | `/api/resources/*` | Read a resource by URI |
| GET | `/api/prompts` | List available prompts |
| POST | `/api/prompts/:name` | Get a prompt with JSON body as arguments |

### Example API Usage

```bash
# List tools
curl -H "Authorization: Bearer your-api-key" http://localhost:3000/api/tools

# Call a tool
curl -X POST \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"path": "/example.txt"}' \
  http://localhost:3000/api/tools/read_file

# Health check
curl http://localhost:3000/health
```

## Web UI

Visit `http://localhost:3000` in your browser for an interactive interface to:
- View and call MCP tools
- Browse and read resources
- List and use prompts

Enter your API key in the input field to authenticate.

## Reverse Proxy Setup

### Nginx

```nginx
server {
    listen 443 ssl;
    server_name mcp.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Caddy

```
mcp.yourdomain.com {
    reverse_proxy localhost:3000
}
```

### Cloudflare Tunnel

```bash
cloudflared tunnel --url http://localhost:3000
```

## Project Structure

```
├── src/
│   ├── index.ts           # Express server entry point
│   ├── config.ts          # Environment configuration
│   ├── mcp/
│   │   └── client.ts      # MCP client wrapper (stdio transport)
│   ├── middleware/
│   │   └── auth.ts        # API key authentication
│   ├── routes/
│   │   ├── api.ts         # REST API routes
│   │   └── health.ts      # Health check endpoint
│   └── public/
│       └── index.html     # Web UI
├── Dockerfile             # Multi-stage Docker build
├── docker-compose.yml     # Docker Compose config
├── .env.example           # Environment template
└── package.json
```

## Security Notes

- Always use HTTPS in production (configure via reverse proxy)
- Use a strong, random API key
- The MCP server runs as a child process with the same permissions as the web server
- Consider network isolation if running untrusted MCP servers
