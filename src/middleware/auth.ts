import { Request, Response, NextFunction } from "express";
import { config } from "../config.js";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Skip auth for health check
  if (req.path === "/health") {
    next();
    return;
  }

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ error: "Missing Authorization header" });
    return;
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    res.status(401).json({ error: "Invalid Authorization header format. Use: Bearer <token>" });
    return;
  }

  const token = parts[1];
  if (token !== config.apiKey) {
    res.status(401).json({ error: "Invalid API key" });
    return;
  }

  next();
}
