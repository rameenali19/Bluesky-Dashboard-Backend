import { serve } from '@hono/node-server'
import { type Context, Hono } from 'hono'
import requestLogger from './middleware/logger.js'
import cors from './middleware/cors.js'
import ErrorHandler from './utils/errorHandler.js'
import RedisConnection from './config/redis.js'
import PostgresConnection from './config/postgresql.js'
import MongodbConnection from './config/mongodb.js'
import CacheHandler from './utils/cacheHandler.js'
import logger from './config/logger.js'
import type { AppContext } from './context/appContext.js'

const postgresConnection = new PostgresConnection();
const mongodbConnection = new MongodbConnection();
const redisConnection = new RedisConnection();
const cacheHandler = new CacheHandler(redisConnection);
const errorHandler = new ErrorHandler();

const appContext: AppContext = {
  postgres: postgresConnection,
  mongodb: mongodbConnection,
  redis: redisConnection,
  cache: cacheHandler
}

const app = new Hono()

//Middleware
app.use("*", requestLogger);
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

  const { createRouter } = await import('./routes/index.js');

  const router = createRouter(appContext);

  app.route("/api", router);

  const server = serve({
    fetch: app.fetch,
    port: PORT
  }, (info) => {
    logger.info({ port: info.port }, "Dashboard API server is running");
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, "Shutting down Dashboard API");
    server.close(async () => {
      await mongodbConnection.disconnect();
      await postgresConnection.disconnect();
      await redisConnection.disconnect();
      process.exit(0);
    })
  }

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

}

start().catch(async (error) => {
  logger.fatal({ err: error }, "Application startup failed");

  await mongodbConnection.disconnect();
  await postgresConnection.disconnect();
  await redisConnection.disconnect();

  process.exitCode = 1;
})
