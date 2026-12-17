import Job from "./job.js";
import { QUEUE_NAMES } from "../constants/queue.js";
import { MAX_ATTEMPTS, RETRY_DELAY_MS } from "../constants/cdc.js";

export default class LikesJob extends Job {
  constructor() {
    super(QUEUE_NAMES.LIKES);
  }

  async schedule(): Promise<void> {
    await this.addJob(
      "likeSignal",
      {
        type: "syncLikes"
      },
      {
        jobId: "like-syncing",
        attempts: MAX_ATTEMPTS,
        backoff: {
          type: "exponential",
          delay: RETRY_DELAY_MS
        },
        removeOnComplete: true,
        removeOnFail: true
      }
    );
  }
}
