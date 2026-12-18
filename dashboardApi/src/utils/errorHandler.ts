import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import logger from "../config/logger.js";

class ErrorHandler {

  handler(err: unknown, c: Context) {

    const statusCode = err instanceof HTTPException ? err.status : 500;
    logger.error({
      err,
      method: c.req.method,
      path: c.req.path,
      statusCode
    }, "HTTP request failed");

    return c.json({
      success: false,
      error: {
        message: err instanceof HTTPException
          ? err.message : "Internal Server Error"
      }
    }, statusCode)

  }

}

export default new ErrorHandler();