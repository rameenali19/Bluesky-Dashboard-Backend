import { Context, Hono } from "hono";

export function routesHandler(
  router: Hono,
  path: string,
  routes: any[]
) {
  routes.forEach((route: any) => {

    const controller = route.controller;
    const fullPath = `${path}${route.path}`;

    router.on(
      route.method,
      fullPath,
      async (c: Context) => {
        const result = await controller[route.handler](c);
        return c.json(result);
      }
    )
  });
}