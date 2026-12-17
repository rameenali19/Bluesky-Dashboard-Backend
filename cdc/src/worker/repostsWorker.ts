import { Worker } from "bullmq"
import mongodbConnection from "../config/mongodb.js";
import redisConnection from "../config/redis.js";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";
import interactionRepository from "../repositories/interactionsRepository.js";
import statsRepository from "../repositories/statsRepository.js";
import activityRepository from "../repositories/activityRepository.js";

const worker = new Worker("repostsQueue", async (job) => {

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
  finally {
    await session.endSession();
  }
},
  {
    connection: redisConnection.getRedisConfig(),
    concurrency: WORKER_CONCURRENCY
  }
);

export default worker;