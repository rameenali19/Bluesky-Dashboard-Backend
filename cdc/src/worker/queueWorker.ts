import { Worker } from "bullmq";
import redisClient from "../config/redis.js";
import { QUEUE_NAMES } from "../constants/queue.js";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";

import postsWorker from "./postsWorker.js";
import likesWorker from "./likesWorker.js";
import repostsWorker from "./repostsWorker.js";

class QueueWorkers {

  private workers: Worker[] = [];

  initialize(): void {
    if (this.workers.length > 0) return;

    const connection = redisClient.getRedisConfig();

    this.workers = [
      postsWorker(connection),
      likesWorker(connection),
      repostsWorker(connection)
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
