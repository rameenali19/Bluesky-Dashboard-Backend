import type { Queue } from "bullmq";
import queueService from "../queues/queueService.js";
import { MAX_ATTEMPTS, RETRY_DELAY_MS, SCHEDULE_CRON } from "../constants/cdc.js";
import { BACKOFF_TYPE } from "../constants/cdc.js";

export default abstract class Producer {
  protected queue: Queue;

  constructor(queueName: string) {
    this.queue = queueService.getQueue(queueName);
  }

  protected async addJob(
    schedulerId: string,
    jobName: string,
    data: object
  ): Promise<void> {
    await this.queue.upsertJobScheduler(
      schedulerId,
      { pattern: SCHEDULE_CRON },
      {
        name: jobName,
        data,
        opts: {
          attempts: MAX_ATTEMPTS,
          backoff: {
            type: BACKOFF_TYPE,
            delay: RETRY_DELAY_MS
          },
          removeOnComplete: true,
          removeOnFail: true
        }
      }
    );
  }

  abstract schedule(): Promise<void>;
}