import { Worker } from "bullmq"
import mongodbConnection from "../config/mongodb.js";
import fetchUnsyncedLikes from "../unsyncedRowFetching/fetchUnsyncedLikes.js"
import redisConnection from "../config/redis.js";
import statsHandler from "../mongodbHandlers/statsHandler.js";
import activityHandler from "../mongodbHandlers/activityHandler.js";
import updatingInteractionsStatus from "../postgresHandler/updatingInteractionsStatus.js";
import interactionPostsHandler from "../mongodbHandlers/interactionPostsHandler.js";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";

const worker = new Worker("likesQueue", async (job) => {

  const client = mongodbConnection.getClient();

  const likes = await fetchUnsyncedLikes();

  if (!likes?.length) return;

  const session = client.startSession();

  try {
    await session.withTransaction(async () => {

      await interactionPostsHandler(likes, session, "like_count");

      await statsHandler("likes", likes.length, session);

      await activityHandler(likes, "likes", session);

    });

    await updatingInteractionsStatus(likes, "likes");
  }
  catch (error) {
    console.log("Likes worker failed: ", error)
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