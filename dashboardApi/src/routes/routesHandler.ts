import { Hono } from "hono";

export function routesHandler(
  router: Hono,
  path: string,
  routes: any[]
) {
  routes.forEach((route) => {

    const controller = new route.controller();
    const fullPath = `${path}${route.path}`;

    router.on(
      route.method,
      fullPath,
      async (c) => {
        const result = await controller[route.handler](c);
        return c.json(result);
      }
    )
  });
}