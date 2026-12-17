import { Worker } from "bullmq"
import fetchUnsyncedReposts from "../unsyncedRowFetching/fetchUnsyncedReposts.js";
import redisConnection from "../config/redis.js";
import mongodbConnection from "../config/mongodb.js";
import interactionPostsHandler from "../mongodbHandlers/interactionPostsHandler.js";
import statsHandler from "../mongodbHandlers/statsHandler.js";
import activityHandler from "../mongodbHandlers/activityHandler.js";
import updatingInteractionsStatus from "../postgresHandler/updatingInteractionsStatus.js";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";

const worker = new Worker("repostsQueue", async (job) => {

  const client = mongodbConnection.getClient();

  const reposts = await fetchUnsyncedReposts();

  if (!reposts?.length) return;

  const session = client.startSession();

  try {
    await session.withTransaction(async () => {

      await interactionPostsHandler(reposts, session, "repost_count");

      await statsHandler("reposts", reposts.length, session);

      await activityHandler(reposts, "reposts", session);

    });


    await updatingInteractionsStatus(reposts, "reposts");
  }
  catch (error) {
    throw error;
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