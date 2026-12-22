import { Context, Hono } from "hono";
import type { RouteConfig } from "../types/route.js";
import type { AppContext } from "../context/appContext.js";
import StatsController from "../controller/statsController.js";
import PipelineController from "../controller/pipelineController.js";

const statsController = new StatsController();
const pipelineController = new PipelineController();

export function routesHandler(
  router: Hono,
  routes: RouteConfig[],
  appContext: AppContext
) {

  routes.forEach((route: RouteConfig) => {
    router.on(
      route.method,
      route.path,
      async (c: Context) => {
        let result
        if (route.controller === "StatsController") {
          result = await statsController[route.handler](c, appContext);
        } else {
          result = await pipelineController[route.handler](c, appContext);
        }
        return c.json({
          success: true,
          data: result
        });
      }
    )
  });
}