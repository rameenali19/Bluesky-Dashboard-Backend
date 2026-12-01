import { Worker } from "bullmq"
import { client } from "../databaseConfig/mongoConfig.js";
import fetchUnsyncedLikes from "../unsyncedRowFetching/fetchUnsyncedLikes.js"
import redisConfig from "../redis/redisConfig.js"
import statsHandler from "../mongodbHandlers/statsHandler.js";
import activityHandler from "../mongodbHandlers/activityHandler.js";
import updatingInteractionsStatus from "../postgresHandler/updatingInteractionsStatus.js";
import interactionPostsHandler from "../mongodbHandlers/interactionPostsHandler.js";

const worker = new Worker("likesQueue", async (job) => {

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
    connection: redisConfig,
    concurrency: 1
  }
);

export default worker;