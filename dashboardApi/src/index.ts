import { serve } from '@hono/node-server'
import { type Context, Hono } from 'hono'
import requestLogger from './middleware/logger.js'
import cors from './middleware/cors.js'
import errorHandler from './utils/errorHandler.js'
import RedisConnection from './config/redis.js'
import PostgresConnection from './config/postgresql.js'
import MongodbConnection from './config/mongodb.js'
import logger from './config/logger.js'

const postgresConnection = new PostgresConnection();
const mongodbConnection = new MongodbConnection();
const redisConnection = new RedisConnection();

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

  const { default: router } = await import('./routes/index.js');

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
