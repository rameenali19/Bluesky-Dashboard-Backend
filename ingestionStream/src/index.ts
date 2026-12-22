import PostRepository from "./repositories/postsRepository.js";
import UsersRepository from "./repositories/usersRepository.js";
import InteractionsRepository from "./repositories/interactionsRepository.js";
import IngestionStateRepository from "./repositories/ingestionStateRepository.js";
import { IngestionService } from "./service/ingestionService.js";
import PostgresConnection from "./config/postgresql.js";
import logger from "./config/logger.js";
import type { AppContext } from "./types/appContext.js";
import type { Dependencies } from "./types/dependencies.js";

async function start() {

  let databaseConnected = false;
  const postgresConnection = new PostgresConnection();
  const ingestionStateRepository = new IngestionStateRepository();
  const usersRepository = new UsersRepository();
  const interactionsRepository = new InteractionsRepository();
  const postsRepository = new PostRepository();

  const dependencies: Dependencies = {
    ingestionStateRepository,
    usersRepository,
    interactionsRepository,
    postsRepository
  };
  const appContext: AppContext = {
    postgres: postgresConnection
  }

  try {
    await postgresConnection.connect();
    databaseConnected = true;

    const ingestion = await IngestionService(appContext, dependencies);
    logger.info("Ingestion service started");

    let shutdownPromise: Promise<void> | null = null;

    function shutdown(): Promise<void> {

      if (shutdownPromise) {
        return shutdownPromise;
      }

      shutdownPromise = (async () => {

        try {
          await ingestion.stop();
        }
        catch (error) {
          logger.error({ err: error }, "Error stopping ingestion");
          process.exitCode = 1;
        }

        try {
          await postgresConnection.disconnect();
        }
        catch (error) {
          logger.error({ err: error }, "Error disconnecting PostgreSQL");
          process.exitCode = 1;
        }

      })()

      return shutdownPromise;
    }

    function handlingError(message: string, err: unknown) {
      logger.fatal({ err }, message);
      void shutdown().finally(() => {
        process.exit(1)
      })
    }

    ingestion.done.catch((error) => {
      logger.fatal({ err: error }, "Jetstream stream failed");
      process.exitCode = 1;
      void shutdown();
    });

    process.on("SIGTERM", () => {
      void shutdown();
    });

    process.on("SIGINT", () => {
      void shutdown();
    });

    process.on("uncaughtException", (error) => {
      handlingError("uncaughtException", error);
    });

    process.on("unhandledRejection", (reason) => {
      handlingError("unhandledRejection", reason);
    });

  }
  catch (error) {
    logger.fatal({ err: error }, "Failed to start ingestion service");
    process.exitCode = 1;

    if (databaseConnected) {
      try {
        await postgresConnection.disconnect();
      }
      catch (disconnectError) {
        logger.error({ err: disconnectError }, "Error disconnecting PostgreSQL");
      }
    }
  }
}

void start();
