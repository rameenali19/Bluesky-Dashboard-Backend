
import postgresConnection from "./config/postgresql.js";
import mongodbConnection from "./config/mongodb.js";
import redisClient from "./config/redis.js";

import queueService from "./queues/queueService.js";
import queueWorkers from "./worker/queueWorker.js";
import scheduler from "./schedulers/scheduler.js";

// Prevent multiple shutdown operations from running simultaneously.
let shutdownPromise: Promise<void> | null = null;

async function shutdown(): Promise<void> {

  if (shutdownPromise) return shutdownPromise;

  shutdownPromise = (async () => {

    try {
      await queueWorkers.close();
    } catch (error) {
      console.error("Error closing workers:", error);
      process.exitCode = 1;
    }

    try {
      await queueService.close();
    } catch (error) {
      console.error("Error closing queues:", error);
      process.exitCode = 1;
    }

    try {
      await redisClient.disconnect();
    } catch (error) {
      console.error("Error disconnecting Redis:", error);
      process.exitCode = 1;
    }

    try {
      await mongodbConnection.disconnect();
    } catch (error) {
      console.error("Error disconnecting MongoDB:", error);
      process.exitCode = 1;
    }

    try {
      await postgresConnection.disconnect();
    } catch (error) {
      console.error("Error disconnecting PostgreSQL:", error);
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
  console.error("Uncaught exception:", error);

  void shutdown().finally(() => {
    process.exit(1);
  });
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);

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
    queueService.initialize();

    queueWorkers.initialize();

    await scheduler.initialize();

  } catch (error) {
    console.error("CDC service startup failed:", error);

    await shutdown();

    process.exitCode = 1;
  }
}

void start();
