import { Worker } from "bullmq";
import postsHandler from "../mongodbHandlers/postsHandler.js";
import redisConnection from "../config/redis.js";
import statsHandler from "../mongodbHandlers/statsHandler.js";
import activityHandler from "../mongodbHandlers/activityHandler.js";
import keywordHandlers from "../mongodbHandlers/keywordHandler.js";
import updatingPostsStatus from "../postgresHandler/updatingPostsStatus.js";
import fetchUnsyncedPosts from "../unsyncedRowFetching/fetchUnsyncedPosts.js";
import mongodbConnection from "../config/mongodb.js";
import hashtagsHandler from "../mongodbHandlers/hashtagsHandler.js";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";

const worker = new Worker("postsQueue", async (job) => {

  const client = mongodbConnection.getClient();

  const posts = await fetchUnsyncedPosts();

  if (!posts?.length) return;

  const session = client.startSession();

  try {
    await session.withTransaction(async () => {

      const postsInserted = await postsHandler(posts, session);

      await statsHandler("posts", postsInserted, session);

      await activityHandler(posts, "posts", session);

      await keywordHandlers(posts, session);

      await hashtagsHandler(posts, session);
    })

    await updatingPostsStatus(posts);
  }
  catch (error) {
    console.log("Posts worker failed: ", error);
    throw error;
  }
  finally {
    await session.endSession();
  }

}, {
  connection: redisConnection.getRedisConfig(),
  concurrency: WORKER_CONCURRENCY
});

export default worker;