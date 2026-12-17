import { Context, Hono } from "hono";
import type { RouteConfig } from "../types/route.js";

export function routesHandler(
  router: Hono,
  routes: RouteConfig[]
) {
  routes.forEach((route: RouteConfig) => {

    router.on(
      route.method,
      route.path,
      async (c: Context) => {
        const result = await route.handler(c);
        return c.json({
          success: true,
          data: result
        });
      }
    )
  });
}