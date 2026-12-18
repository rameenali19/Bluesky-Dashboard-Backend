import type { Worker } from "bullmq";
import redisClient from "../config/redis.js";
import createPostsWorker from "./postsWorker.js";
import createLikesWorker from "./likesWorker.js";
import createRepostsWorker from "./repostsWorker.js";

class QueueWorkers {

  private workers: Worker[] = [];

  initialize(): void {
    if (this.workers.length > 0) return;

    const connection = redisClient.getRedisConfig();

    this.workers = [
      createPostsWorker(connection),
      createLikesWorker(connection),
      createRepostsWorker(connection)
    ];
  }

  async close(): Promise<void> {
    await Promise.all(
      this.workers.map((worker) => worker.close())
    );

    this.workers = [];
  }
}

const queueWorkers = new QueueWorkers();

export default queueWorkers;