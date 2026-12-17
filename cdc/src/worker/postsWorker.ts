import { Worker } from "bullmq";
import redisConnection from "../config/redis.js";
import mongodbConnection from "../config/mongodb.js";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";
import statsRepository from "../repositories/statsRepository.js";
import postsRepository from "../repositories/postsRepository.js";
import activityRepository from "../repositories/activityRepository.js";
import keywordsRepository from "../repositories/keywordsRepository.js";
import hashtagsRepository from "../repositories/hashtagsRepository.js";

const worker = new Worker("postsQueue", async (job) => {

  const client = mongodbConnection.getClient();

  const posts = await postsRepository.fetchUnsyncedPosts();

  if (!posts?.length) return;

  const session = client.startSession();

  try {
    await session.withTransaction(async () => {

      const postsInserted = await postsRepository.upsertPosts(posts, session);

      await statsRepository.updateDashboardStats("posts", postsInserted, session);

      await activityRepository.updateActivityPerMinute(posts, "posts", session);

      await keywordsRepository.updateTrendingKeywords(posts, session);

      await hashtagsRepository.updateTrendingHashtags(posts, session);
    })

    await postsRepository.markPostsAsSynced(posts);
  }
  finally {
    await session.endSession();
  }

}, {
  connection: redisConnection.getRedisConfig(),
  concurrency: WORKER_CONCURRENCY
});

export default worker;