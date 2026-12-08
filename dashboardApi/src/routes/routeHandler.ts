export function setupRoutes(router: any, routes: any) {
  routes.forEach((route: any) => {
    const controller = new route.controller
    router[route.method](route.path, async (req: any, res: any, next: any) => {
      try {
        const response = await controller[route.handler](req);
        res.json(response);
      } catch (error) {
        next(error);
      }
    });
  });
}