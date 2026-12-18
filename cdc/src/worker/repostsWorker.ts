import { Worker } from "bullmq"
import mongodbConnection from "../config/mongodb.js";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";
import interactionRepository from "../repositories/interactionsRepository.js";
import statsRepository from "../repositories/statsRepository.js";
import activityRepository from "../repositories/activityRepository.js";
import type { ConnectionOptions } from "bullmq";
import { QUEUE_NAMES } from "../constants/queue.js";
import logger from "../config/logger.js";

function createRepostsWorker(connection: ConnectionOptions): Worker {

  return new Worker(QUEUE_NAMES.REPOSTS, async (job) => {

    const client = mongodbConnection.getClient();

    const reposts = await interactionRepository.fetchUnsyncedReposts();

    if (!reposts?.length) return;

    const session = client.startSession();

    try {
      await session.withTransaction(async () => {

        await interactionRepository.updateInteractionCounts(reposts, session, "repost_count");

        await statsRepository.updateDashboardStats("reposts", reposts.length, session);

        await activityRepository.updateActivityPerMinute(reposts, "reposts", session);

      });

      await interactionRepository.markInteractionsAsSynced(reposts, "reposts");
    }
    catch (error) {
      logger.error({ err: error, jobId: job.id }, "Reposts worker job failed");
      throw error;
    }
    finally {
      await session.endSession();
    }
  },
    {
      connection,
      concurrency: WORKER_CONCURRENCY
    }
  );
}
export default createRepostsWorker;