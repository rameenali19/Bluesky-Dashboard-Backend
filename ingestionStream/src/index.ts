import { ingestionService } from "./service/ingestionService.js";
import postgresConnection from "./databaseConfig/postgresConfig.js";

async function start() {

  await postgresConnection.connect();
  const ingestion = await ingestionService();

  ingestion.done.catch((error) => {
    console.error("Jetstream stream failed:", error);
  });

  process.on("SIGTERM", async () => {
    await ingestion.stop();
    await postgresConnection.disconnect();

    process.exit(0);
  })
}

start().catch((error) => {
  console.error("Failed to start ingestion service:", error);
  process.exit(1);
})
