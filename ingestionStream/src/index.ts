
import { ingestionService } from "./service/ingestionService.js";
import postgresConnection from "./databaseConfig/postgresConfig.js";

async function start() {

  let databaseConnected = false;

  try {
    await postgresConnection.connect();
    databaseConnected = true;

    const ingestion = await ingestionService();

    let shutdownStarted = false;

    async function shutdown() {

      if (shutdownStarted) {
        return;
      }

      shutdownStarted = true;

      try {
        await ingestion.stop();
      }
      catch (error) {
        console.error("Error stopping ingestion:", error);
        process.exitCode = 1;
      }

      try {
        await postgresConnection.disconnect();
      }
      catch (error) {
        console.error("Error disconnecting PostgreSQL:", error);
        process.exitCode = 1;
      }
    }

    ingestion.done.catch((error) => {
      console.error("Jetstream stream failed:", error);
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
      console.error("Uncaught exception:", error);
      process.exitCode = 1;
      void shutdown();
    });

    process.on("unhandledRejection", (reason) => {
      console.error("Unhandled rejection:", reason);
      process.exitCode = 1;
      void shutdown();
    });

  }
  catch (error) {
    console.error("Failed to start ingestion service:", error);
    process.exitCode = 1;

    if (databaseConnected) {
      try {
        await postgresConnection.disconnect();
      }
      catch (disconnectError) {
        console.error("Error disconnecting PostgreSQL:", disconnectError);
      }
    }
  }
}

void start();
