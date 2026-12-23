import PostgresConnection from "./config/postgresql.js";
import MongoDBConnection from "./config/mongodb.js";
import RedisClient from "./config/redis.js";
import logger from "./config/logger.js";
import queueService from "./queues/queueService.js";
import queueWorkers from "./worker/queueWorker.js";
import scheduler from "./schedulers/scheduler.js";
import type { AppContext } from "./types/appContext.js";
import type { Dependencies } from "./types/dependencies.js";
import ActivityRepository from "./repositories/activityRepository.js";
import HashtagsRepository from "./repositories/hashtagsRepository.js";
import KeywordsRepository from "./repositories/keywordsRepository.js";
import StatsRepository from "./repositories/statsRepository.js";
import InteractionsRepository from "./repositories/interactionsRepository.js";
import PostsRepository from "./repositories/postsRepository.js";
import LikesJob from "./jobs/likesJob.js";
import RepostsJob from "./jobs/repostsJob.js";
import PostsJob from "./jobs/postsJob.js";

// Prevent multiple shutdown operations from running simultaneously.
let shutdownPromise: Promise<void> | null = null;
const postgresConnection = new PostgresConnection();
const mongodbConnection = new MongoDBConnection();
const redisClient = new RedisClient();
const activityRepository = new ActivityRepository();
const hashtagsRepository = new HashtagsRepository();
const keywordsRepository = new KeywordsRepository();
const statsRepository = new StatsRepository();
const interactionsRepository = new InteractionsRepository();
const postsRepository = new PostsRepository();
const likesJob = new LikesJob();
const repostsJob = new RepostsJob();
const postsJob = new PostsJob();

const appContext: AppContext = {
  postgres: postgresConnection,
  mongodb: mongodbConnection,
  redis: redisClient,
};

const dependencies = {
  activityRepository,
  hashtagsRepository,
  keywordsRepository,
  statsRepository,
  interactionsRepository,
  postsRepository,
  likesJob,
  repostsJob,
  postsJob,
};

async function shutdown(): Promise<void> {

  if (shutdownPromise) return shutdownPromise;

  shutdownPromise = (async () => {

    try {
      await queueWorkers.close();
    } catch (error) {
      logger.error({ err: error }, "Error closing workers");
      process.exitCode = 1;
    }

    try {
      await queueService.close();
    } catch (error) {
      logger.error({ err: error }, "Error closing queues");
      process.exitCode = 1;
    }

    try {
      await redisClient.disconnect();
    } catch (error) {
      logger.error({ err: error }, "Error disconnecting Redis");
      process.exitCode = 1;
    }

    try {
      await mongodbConnection.disconnect();
    } catch (error) {
      logger.error({ err: error }, "Error disconnecting MongoDB");
      process.exitCode = 1;
    }

    try {
      await postgresConnection.disconnect();
    } catch (error) {
      logger.error({ err: error }, "Error disconnecting PostgreSQL");
      process.exitCode = 1;
    }

  })();

  return shutdownPromise;
}

// Handle graceful shutdown signals.
process.on("SIGTERM", () => {
  void shutdown();
});

process.on("SIGINT", () => {
  void shutdown();
});

// Handle unexpected errors.
process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "Uncaught exception");

  void shutdown().finally(() => {
    process.exit(1);
  });
});

process.on("unhandledRejection", (reason) => {
  logger.fatal({ err: reason }, "Unhandled rejection");

  void shutdown().finally(() => {
    process.exit(1);
  });
});

// Start CDC service.
async function start(): Promise<void> {

  try {

    await postgresConnection.connect();
    await mongodbConnection.connect();
    await redisClient.connect();
    queueService.initialize(appContext);

    queueWorkers.initialize(appContext, dependencies);

    await scheduler.initialize();

  } catch (error) {
    logger.fatal({ err: error }, "CDC service startup failed");

    await shutdown();

    process.exitCode = 1;
  }
}

void start();
