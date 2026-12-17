import { serve } from '@hono/node-server'
import { Context, Hono } from 'hono'
import logger from './middleware/logger.js'
import cors from './middleware/cors.js'
import errorHandler from './utils/errorHandler.js'
import mongodbConnection from './config/mongodb.js'
import postgresConnection from './config/postgresql.js'
import redisConnection from './config/redis.js'

const app = new Hono()

//Middleware
app.use("*", logger);
app.use("*", cors);

//Error Handler
app.onError((error, c: Context) => {

  return errorHandler.handler(error, c);

})

const PORT = Number(process.env.PORT) || 3000;


async function start() {

  await postgresConnection.connect();
  await mongodbConnection.connect();
  await redisConnection.connect();

  const { default: router } = await import('./routes/index.js');

  app.route("/api", router);

  const server = serve({
    fetch: app.fetch,
    port: PORT
  }, (info) => {
    console.log(`Server is running on ${info.port}`);
  });

  const shutdown = (signal: string) => {
    server.close(async () => {
      await mongodbConnection.disconnect();
      await postgresConnection.disconnect();
      await postgresConnection.disconnect();
      process.exit(0);
    })
  }

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

}

start().catch(async (error) => {
  console.error("Application startup failed:", error);

  await mongodbConnection.disconnect();
  await postgresConnection.disconnect();
  await postgresConnection.disconnect();

  process.exitCode = 1;
})
