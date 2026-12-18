import { createMiddleware } from "hono/factory";
import logger from "../config/logger.js";

const requestLogger = createMiddleware(async (c, next) => {

  logger.info({
    method: c.req.method,
    path: c.req.path
  }, "Incoming request");

  await next();
});

export default requestLogger;