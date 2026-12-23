import { Worker } from "bullmq"
import { WORKER_CONCURRENCY } from "../constants/cdc.js";
import type { ConnectionOptions } from "bullmq";
import { QUEUE_NAMES } from "../constants/queue.js";
import logger from "../config/logger.js";
import LikesJob from "../jobs/likesJob.js";
import type { AppContext } from "../types/appContext.js";
import type { Dependencies } from "../types/dependencies.js";

function createLikesWorker(connection: ConnectionOptions, appContext: AppContext, dependencies: Dependencies): Worker {
  const likeJob = new LikesJob();

  return new Worker(QUEUE_NAMES.LIKES, async (job) => {
    try {
      await likeJob.execute(appContext, dependencies);
    }
    catch (error) {
      logger.error(
        { err: error, jobId: job.id },
        "Likes worker job failed"
      );
      throw error;
    }
  },
    {
      connection,
      concurrency: WORKER_CONCURRENCY,
    }
  )
}
export default createLikesWorker;