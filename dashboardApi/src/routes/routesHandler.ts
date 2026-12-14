import { Context, Hono } from "hono";

export function routesHandler(
  router: Hono,
  routes: any[]
) {
  routes.forEach((route: any) => {

    const controller = route.controller;

    router.on(
      route.method,
      route.path,
      async (c: Context) => {
        const result = await controller[route.handler](c);
        return c.json(result);
      }
    )
  });
}