import type { Worker } from "bullmq";
import createPostsWorker from "./postsWorker.js";
import createLikesWorker from "./likesWorker.js";
import createRepostsWorker from "./repostsWorker.js";
import type { AppContext } from "../types/appContext.js";
import type { Dependencies } from "../types/dependencies.js";

class QueueWorkers {

  private workers: Worker[] = [];

  initialize(appContext: AppContext, dependencies: Dependencies): void {
    if (this.workers.length > 0) return;

    const redisClient = appContext.redis;
    const connection = redisClient.getRedisConfig();

    this.workers = [
      createPostsWorker(connection, appContext, dependencies),
      createLikesWorker(connection, appContext, dependencies),
      createRepostsWorker(connection, appContext, dependencies)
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