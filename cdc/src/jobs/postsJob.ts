import Job from "./job.js";
import { QUEUE_NAMES } from "../constants/queue.js";
import { MAX_ATTEMPTS, RETRY_DELAY_MS } from "../constants/cdc.js";

export default class PostsJob extends Job {
  constructor() {
    super(QUEUE_NAMES.POSTS);
  }

  async schedule(): Promise<void> {
    await this.addJob(
      "postSignal",
      {
        type: "syncPosts"
      },
      {
        jobId: "post-syncing",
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
