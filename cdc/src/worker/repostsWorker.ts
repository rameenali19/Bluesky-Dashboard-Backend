import { Worker } from "bullmq"
import { WORKER_CONCURRENCY } from "../constants/cdc.js";
import type { ConnectionOptions } from "bullmq";
import { QUEUE_NAMES } from "../constants/queue.js";
import logger from "../config/logger.js";
import RepostsJob from "../jobs/repostsJob.js";
import type { AppContext } from "../types/appContext.js";
import type { Dependencies } from "../types/dependencies.js";

function createRepostsWorker(connection: ConnectionOptions, appContext: AppContext, dependencies: Dependencies): Worker {

  const repostsJob = new RepostsJob();
  return new Worker(QUEUE_NAMES.REPOSTS, async (job) => {

    try {
      await repostsJob.execute(appContext, dependencies);
    }
    catch (error) {
      logger.error(
        { err: error, jobId: job.id },
        "Reposts worker job failed"
      );
      throw error;
    }

  },
    {
      connection,
      concurrency: WORKER_CONCURRENCY
    }
  );
}
export default createRepostsWorker;