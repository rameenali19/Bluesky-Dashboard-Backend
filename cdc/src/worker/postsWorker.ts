import { Worker } from "bullmq";
import { WORKER_CONCURRENCY } from "../constants/cdc.js";
import type { ConnectionOptions } from "bullmq";
import { QUEUE_NAMES } from "../constants/queue.js";
import logger from "../config/logger.js";
import type { AppContext } from "../types/appContext.js";
import type { Dependencies } from "../types/dependencies.js";

function createPostsWorker(connection: ConnectionOptions, appContext: AppContext, dependencies: Dependencies): Worker {
  const postsJob = dependencies.postsJob;
  return new Worker(QUEUE_NAMES.POSTS, async (job) => {

    try {
      await postsJob.execute(appContext, dependencies);
    }
    catch (error) {
      logger.error(
        { err: error, jobId: job.id },
        "Posts worker job failed"
      );
      throw error;
    }
  },
    {
      connection,
      concurrency: WORKER_CONCURRENCY,
    })
}

export default createPostsWorker;