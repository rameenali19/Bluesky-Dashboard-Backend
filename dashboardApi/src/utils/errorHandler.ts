import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";

class ErrorHandler {

  handler(err: unknown, c: Context) {

    const statusCode = err instanceof HTTPException ? err.status : 500;
    console.error(`[${c.req.method}] ${c.req.path} - ${statusCode}`, err);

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