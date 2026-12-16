
import { ingestionService } from "./service/ingestionService.js";
import postgresConnection from "./databaseConfig/postgresConfig.js";


async function start() {

  let databaseConnected = false;

  try {
    await postgresConnection.connect();
    databaseConnected = true;

    const ingestion = await ingestionService();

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

      })()

      return shutdownPromise;
    }

    function handlingError(message: string, err: unknown) {
      console.error(message, err);
      void shutdown().finally(() => {
        process.exit(1)
      })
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
      handlingError("uncaughtException", error);
    });

    process.on("unhandledRejection", (reason) => {
      handlingError("unhandledRejection", reason);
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
