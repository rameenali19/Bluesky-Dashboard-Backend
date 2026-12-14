import type { Context } from "hono";

export interface RouteConfig {
  path: string,
  method: "GET" | "POST" | "DELETE" | "PUT" | "PATCH",
  handler: (c: Context) => Promise<unknown>;
}