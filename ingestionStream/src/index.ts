import { ingestionService } from "./service/ingestionService.js";
import postgresConnection from "./databaseConfig/postgresConfig.js";

async function start() {

  await postgresConnection.connect();
  const ingestion = await ingestionService();

  ingestion.done.catch((error) => {
    console.error("Jetstream stream failed:", error);
  });

  async function shutdown() {

    try {
      await ingestion.stop();
    }
    catch (error) {
      console.error("Error stopping ingestion:", error);
      process.exitCode = 1;
    }
    finally {
      await postgresConnection.disconnect();
    }
  }

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

start().catch((error) => {
  console.error("Failed to start ingestion service:", error);
  process.exit(1);
})
