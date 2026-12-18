import { Worker } from "bullmq"
import mongodbConnection from "../config/mongodb.js";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";
import interactionRepository from "../repositories/interactionsRepository.js";
import statsRepository from "../repositories/statsRepository.js";
import activityRepository from "../repositories/activityRepository.js";
import type { ConnectionOptions } from "bullmq";
import { QUEUE_NAMES } from "../constants/queue.js";
import logger from "../config/logger.js";


function createLikesWorker(connection: ConnectionOptions): Worker {

  return new Worker(QUEUE_NAMES.LIKES, async (job) => {

    const client = mongodbConnection.getClient();

    const likes = await interactionRepository.fetchUnsyncedLikes();

    if (!likes?.length) return;

    const session = client.startSession();

    try {
      await session.withTransaction(async () => {

        await interactionRepository.updateInteractionCounts(likes, session, "like_count");

        await statsRepository.updateDashboardStats("likes", likes.length, session);

        await activityRepository.updateActivityPerMinute(likes, "likes", session);

      });
      await interactionRepository.markInteractionsAsSynced(likes, "likes");
    }
    catch (error) {
      logger.error({ err: error, jobId: job.id }, "Likes worker job failed");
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

export default createLikesWorker;